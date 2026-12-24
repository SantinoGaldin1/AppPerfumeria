-- Avisos dentro de la app (la campanita), apelaciones de cuentas suspendidas y los datos
-- para mandar notificaciones al celular.

-- ---------- Avisos ----------
create table public.avisos (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null references auth.users (id) on delete cascade,
  tipo text not null check (tipo in (
    'suspendido', 'reactivado', 'apelacion_rechazada', 'apelacion_nueva', 'perfume_aprobado'
  )),
  datos jsonb not null default '{}',
  leido boolean not null default false,
  creado_en timestamptz not null default now()
);
alter table public.avisos enable row level security;
revoke all on public.avisos from anon, authenticated;
-- Cada uno ve y borra los suyos; lo único que puede cambiar es marcarlos como leídos
grant select, delete on public.avisos to authenticated;
grant update (leido) on public.avisos to authenticated;
grant all on public.avisos to service_role;
create policy "avisos: solo los propios" on public.avisos
  for all to authenticated
  using (usuario_id = (select auth.uid()))
  with check (usuario_id = (select auth.uid()));

-- ---------- Apelaciones ----------
create table public.apelaciones (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null references auth.users (id) on delete cascade,
  mensaje text not null check (length(mensaje) between 10 and 500),
  estado text not null default 'pendiente'
    check (estado in ('pendiente', 'aceptada', 'rechazada')),
  creada_en timestamptz not null default now()
);
alter table public.apelaciones enable row level security;
revoke all on public.apelaciones from anon, authenticated;
grant all on public.apelaciones to service_role;

create function public.mi_estado()
returns jsonb
language sql
stable
security definer set search_path = ''
as $$
  select jsonb_build_object(
    'suspendido',
      exists (select 1 from public.suspendidos where usuario_id = (select auth.uid())),
    'apelacion_pendiente',
      exists (select 1 from public.apelaciones
              where usuario_id = (select auth.uid()) and estado = 'pendiente')
  );
$$;

create function public.apelar(p_mensaje text)
returns void
language plpgsql
security definer set search_path = ''
as $$
declare
  yo uuid := (select auth.uid());
begin
  if not exists (select 1 from public.suspendidos where usuario_id = yo) then
    raise exception 'no_suspendido';
  end if;
  -- Una a la vez y pocas por mes: que no se pueda llenar de mensajes al administrador
  if exists (select 1 from public.apelaciones where usuario_id = yo and estado = 'pendiente')
    or (select count(*) from public.apelaciones
        where usuario_id = yo and creada_en > now() - interval '30 days') >= 3 then
    raise exception 'limite_apelaciones';
  end if;
  insert into public.apelaciones (usuario_id, mensaje) values (yo, trim(p_mensaje));
  insert into public.avisos (usuario_id, tipo)
    select usuario_id, 'apelacion_nueva' from public.administradores;
end;
$$;

create function public.admin_apelaciones()
returns table (id uuid, email text, mensaje text, creada_en timestamptz)
language plpgsql
stable
security definer set search_path = ''
as $$
begin
  if not public.es_admin() then
    raise exception 'no_autorizado';
  end if;
  return query
    select a.id, u.email::text, a.mensaje, a.creada_en
    from public.apelaciones a join auth.users u on u.id = a.usuario_id
    where a.estado = 'pendiente'
    order by a.creada_en
    limit 50;
end;
$$;

-- Suspender y reactivar avisan a la persona
create or replace function public.admin_suspender(p_usuario uuid, p_suspender boolean)
returns void
language plpgsql
security definer set search_path = ''
as $$
begin
  if not public.es_admin() then
    raise exception 'no_autorizado';
  end if;
  if exists (select 1 from public.administradores where usuario_id = p_usuario) then
    raise exception 'es_administrador';
  end if;
  if p_suspender then
    insert into public.suspendidos (usuario_id) values (p_usuario) on conflict do nothing;
    if found then
      insert into public.avisos (usuario_id, tipo) values (p_usuario, 'suspendido');
    end if;
  else
    delete from public.suspendidos where usuario_id = p_usuario;
    if found then
      update public.apelaciones set estado = 'aceptada'
        where usuario_id = p_usuario and estado = 'pendiente';
      insert into public.avisos (usuario_id, tipo) values (p_usuario, 'reactivado');
    end if;
  end if;
end;
$$;

create function public.admin_resolver_apelacion(p_id uuid, p_aceptar boolean)
returns void
language plpgsql
security definer set search_path = ''
as $$
declare
  quien uuid;
begin
  if not public.es_admin() then
    raise exception 'no_autorizado';
  end if;
  select usuario_id into quien from public.apelaciones
    where id = p_id and estado = 'pendiente';
  if quien is null then
    return;
  end if;
  if p_aceptar then
    perform public.admin_suspender(quien, false);
  else
    update public.apelaciones set estado = 'rechazada' where id = p_id;
    insert into public.avisos (usuario_id, tipo) values (quien, 'apelacion_rechazada');
  end if;
end;
$$;

-- Al aprobar un perfume se le avisa a quien lo cargó
create function public.avisar_aprobado()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  if new.estado = 'verificado' and old.estado <> 'verificado' and new.creado_por is not null
  then
    insert into public.avisos (usuario_id, tipo, datos) values (
      new.creado_por, 'perfume_aprobado',
      jsonb_build_object('perfume', new.marca || ' ' || new.nombre)
    );
  end if;
  return new;
end;
$$;
revoke execute on function public.avisar_aprobado() from public, anon, authenticated;
create trigger perfumes_aprobado
  after update on public.perfumes
  for each row execute function public.avisar_aprobado();

-- ---------- Notificaciones al celular ----------
-- Una fila por celular. "hora": recomendación diaria; "hora_admin": resumen para el
-- administrador; vacías = apagadas.
create table public.suscripciones (
  -- Solo los servicios de avisos de los navegadores: el servidor llama a esta dirección y
  -- no debe poder usarse para que llame a cualquier sitio
  endpoint text primary key check (
    length(endpoint) <= 1000 and endpoint ~
    '^https://([a-z0-9-]+\.)*(googleapis\.com|push\.services\.mozilla\.com|push\.apple\.com|notify\.windows\.com)/'
  ),
  usuario_id uuid not null references auth.users (id) on delete cascade,
  p256dh text not null check (length(p256dh) <= 200),
  auth text not null check (length(auth) <= 100),
  hora smallint check (hora between 0 and 23),
  hora_admin smallint check (hora_admin between 0 and 23),
  zona text not null check (length(zona) <= 60),
  ultimo date,
  ultimo_admin date
);
alter table public.suscripciones enable row level security;
revoke all on public.suscripciones from anon, authenticated;
grant select, delete on public.suscripciones to authenticated;
grant all on public.suscripciones to service_role;
create policy "suscripciones: solo las propias" on public.suscripciones
  for all to authenticated
  using (usuario_id = (select auth.uid()))
  with check (usuario_id = (select auth.uid()));

-- Guardar pasa por acá: si el celular lo usaba otra cuenta, pasa a la actual
create function public.guardar_suscripcion(
  p_endpoint text, p_p256dh text, p_auth text, p_hora int, p_hora_admin int, p_zona text
)
returns void
language plpgsql
security definer set search_path = ''
as $$
declare
  yo uuid := (select auth.uid());
begin
  if yo is null then
    raise exception 'no_autorizado';
  end if;
  if (select count(*) from public.suscripciones
      where usuario_id = yo and endpoint <> p_endpoint) >= 10 then
    raise exception 'limite_dispositivos';
  end if;
  insert into public.suscripciones
    (endpoint, usuario_id, p256dh, auth, hora, hora_admin, zona)
  values (p_endpoint, yo, p_p256dh, p_auth, p_hora, p_hora_admin, p_zona)
  on conflict (endpoint) do update set
    usuario_id = yo, p256dh = excluded.p256dh, auth = excluded.auth,
    hora = excluded.hora, hora_admin = excluded.hora_admin, zona = excluded.zona;
end;
$$;

revoke execute on function public.mi_estado() from public, anon;
revoke execute on function public.apelar(text) from public, anon;
revoke execute on function public.admin_apelaciones() from public, anon;
revoke execute on function public.admin_resolver_apelacion(uuid, boolean) from public, anon;
revoke execute on function
  public.guardar_suscripcion(text, text, text, int, int, text) from public, anon;
grant execute on function public.mi_estado() to authenticated;
grant execute on function public.apelar(text) to authenticated;
grant execute on function public.admin_apelaciones() to authenticated;
grant execute on function public.admin_resolver_apelacion(uuid, boolean) to authenticated;
grant execute on function
  public.guardar_suscripcion(text, text, text, int, int, text) to authenticated;
