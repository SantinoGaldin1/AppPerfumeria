-- El administrador revisa todos los datos de un perfume antes de aprobarlo, y puede
-- suspender a quien carga mal. Suspender no borra nada y se puede deshacer: la persona
-- sigue usando su colección, pero no puede crear ni cambiar perfumes del catálogo
-- compartido ni usar la IA.

create table public.suspendidos (
  usuario_id uuid primary key references auth.users (id) on delete cascade,
  desde timestamptz not null default now()
);
alter table public.suspendidos enable row level security;
revoke all on public.suspendidos from anon, authenticated;
grant all on public.suspendidos to service_role;

create function public.bloquear_suspendidos()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  if exists (select 1 from public.suspendidos where usuario_id = (select auth.uid())) then
    raise exception 'cuenta_suspendida';
  end if;
  return new;
end;
$$;
revoke execute on function public.bloquear_suspendidos() from public, anon, authenticated;
create trigger perfumes_suspendidos
  before insert or update on public.perfumes
  for each row execute function public.bloquear_suspendidos();

-- La IA: a una cuenta suspendida se le contesta que no tiene usos disponibles
create or replace function public.registrar_lectura(p_usuario uuid, p_maximo integer)
returns boolean
language plpgsql
set search_path = ''
as $$
begin
  if exists (select 1 from public.suspendidos where usuario_id = p_usuario) or (
    select coalesce(sum(cantidad), 0) from public.lecturas_etiqueta
    where fecha = current_date
  ) >= 400 then
    return false;
  end if;
  insert into public.lecturas_etiqueta as l (usuario_id, cantidad)
  values (p_usuario, 1)
  on conflict (usuario_id, fecha)
    do update set cantidad = l.cantidad + 1 where l.cantidad < p_maximo;
  return found;
end;
$$;

create or replace function public.registrar_busqueda(p_usuario uuid, p_maximo integer)
returns boolean
language plpgsql
set search_path = ''
as $$
begin
  if exists (select 1 from public.suspendidos where usuario_id = p_usuario) or (
    select coalesce(sum(cantidad), 0) from public.busquedas_ia where fecha = current_date
  ) >= 150 then
    return false;
  end if;
  insert into public.busquedas_ia as b (usuario_id, cantidad)
  values (p_usuario, 1)
  on conflict (usuario_id, fecha)
    do update set cantidad = b.cantidad + 1 where b.cantidad < p_maximo;
  return found;
end;
$$;

-- ---------- Revisión con todos los datos ----------
drop function public.admin_pendientes();
create function public.admin_pendientes()
returns table (
  id uuid, marca text, nombre text, concentracion text, familias text[], acordes text[],
  intensidad text, creado_en timestamptz, usos bigint, autor text
)
language plpgsql
stable
security definer set search_path = ''
as $$
begin
  if not public.es_admin() then
    raise exception 'no_autorizado';
  end if;
  return query
    select p.id, p.marca, p.nombre, p.concentracion, p.familias, p.acordes,
      p.intensidad, p.creado_en,
      (select count(*) from public.coleccion c where c.perfume_id = p.id),
      (select u.email::text from auth.users u where u.id = p.creado_por)
    from public.perfumes p
    where p.estado <> 'verificado' and p.creado_por is not null
    order by p.creado_en desc
    limit 50;
end;
$$;

drop function public.admin_aprobar(uuid, text, text, text, text);
create function public.admin_aprobar(
  p_id uuid, p_marca text, p_nombre text,
  p_marca_normalizada text, p_nombre_normalizado text,
  p_familias text[], p_acordes text[], p_intensidad text
)
returns void
language plpgsql
security definer set search_path = ''
as $$
begin
  if not public.es_admin() then
    raise exception 'no_autorizado';
  end if;
  update public.perfumes set
    marca = p_marca, nombre = p_nombre,
    marca_normalizada = p_marca_normalizada, nombre_normalizado = p_nombre_normalizado,
    familias = p_familias, acordes = p_acordes, intensidad = p_intensidad,
    estado = 'verificado', fuente = 'verificado'
  where id = p_id;
end;
$$;

-- ---------- Usuarios ----------
-- Primero quienes tienen perfumes sin revisar; se puede buscar por correo
create function public.admin_usuarios(p_buscar text)
returns table (
  id uuid, email text, cargados bigint, pendientes bigint, suspendido boolean,
  es_administrador boolean
)
language plpgsql
stable
security definer set search_path = ''
as $$
begin
  if not public.es_admin() then
    raise exception 'no_autorizado';
  end if;
  return query
    select u.id, u.email::text,
      count(p.id),
      count(p.id) filter (where p.estado <> 'verificado'),
      exists (select 1 from public.suspendidos s where s.usuario_id = u.id),
      exists (select 1 from public.administradores a where a.usuario_id = u.id)
    from auth.users u
    left join public.perfumes p on p.creado_por = u.id
    where position(lower(p_buscar) in lower(u.email)) > 0
    group by u.id
    order by 4 desc, 3 desc, u.email
    limit 50;
end;
$$;

create function public.admin_suspender(p_usuario uuid, p_suspender boolean)
returns void
language plpgsql
security definer set search_path = ''
as $$
begin
  if not public.es_admin() then
    raise exception 'no_autorizado';
  end if;
  -- Un administrador no se suspende: podrías quedarte afuera de tu propia app
  if exists (select 1 from public.administradores where usuario_id = p_usuario) then
    raise exception 'es_administrador';
  end if;
  if p_suspender then
    insert into public.suspendidos (usuario_id) values (p_usuario) on conflict do nothing;
  else
    delete from public.suspendidos where usuario_id = p_usuario;
  end if;
end;
$$;

revoke execute on function public.admin_pendientes() from public, anon;
revoke execute on function
  public.admin_aprobar(uuid, text, text, text, text, text[], text[], text)
  from public, anon;
revoke execute on function public.admin_usuarios(text) from public, anon;
revoke execute on function public.admin_suspender(uuid, boolean) from public, anon;
grant execute on function public.admin_pendientes() to authenticated;
grant execute on function
  public.admin_aprobar(uuid, text, text, text, text, text[], text[], text)
  to authenticated;
grant execute on function public.admin_usuarios(text) to authenticated;
grant execute on function public.admin_suspender(uuid, boolean) to authenticated;
