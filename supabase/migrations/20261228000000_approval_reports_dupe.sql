-- 1) Catálogo con aprobación: lo que carga una persona lo ve ella sola hasta que el
--    administrador lo apruebe. 2) El administrador edita cualquier perfume. 3) Reportes de
--    errores escritos por la gente. 4) "No original" en Mi frasco.

-- ---------- Visibilidad del catálogo ----------
alter table public.perfumes
  add column publico boolean not null default false,
  add column rechazado boolean not null default false;
-- Lo que ya era del catálogo de la app o estaba aprobado sigue a la vista de todos
update public.perfumes set publico = true where creado_por is null or estado = 'verificado';

-- security definer: mira las listas propias sin depender de las políticas de esas tablas
create function public.lo_tengo(p_perfume uuid)
returns boolean
language sql
stable
security definer set search_path = ''
as $$
  select exists (select 1 from public.coleccion
                 where perfume_id = p_perfume and usuario_id = (select auth.uid()))
    or exists (select 1 from public.deseados
               where perfume_id = p_perfume and usuario_id = (select auth.uid()))
    or exists (select 1 from public.usos
               where perfume_id = p_perfume and usuario_id = (select auth.uid()));
$$;

drop policy "perfumes: ver" on public.perfumes;
create policy "perfumes: ver" on public.perfumes
  for select to authenticated
  using (publico or creado_por = (select auth.uid()) or public.lo_tengo(id));

-- Nadie puede publicar lo que carga
drop policy "perfumes: crear" on public.perfumes;
create policy "perfumes: crear" on public.perfumes
  for insert to authenticated
  with check (
    creado_por = (select auth.uid()) and estado <> 'verificado' and fuente <> 'verificado'
    and not publico and not rechazado
  );

drop policy "perfumes: editar los propios" on public.perfumes;
create policy "perfumes: editar los propios" on public.perfumes
  for update to authenticated
  using (
    creado_por = (select auth.uid())
    and estado <> 'verificado'
    and not public.usado_por_otros(id)
  )
  with check (
    creado_por = (select auth.uid()) and estado <> 'verificado' and fuente <> 'verificado'
    and not publico and not rechazado
  );

-- Si otra persona ya cargó ese perfume y todavía no es público, se comparte la misma fila
-- (no puede haber dos iguales). Solo devuelve el id, y solo si se sabe marca y nombre.
create function public.perfume_existente(
  p_marca text, p_nombre text, p_concentracion text
)
returns uuid
language sql
stable
security definer set search_path = ''
as $$
  select id from public.perfumes
  where marca_normalizada = p_marca and nombre_normalizado = p_nombre
    and concentracion = p_concentracion and (select auth.uid()) is not null;
$$;

-- Aprobar (o corregir como administrador) lo publica
create function public.publicar_verificado()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.estado = 'verificado' then
    new.publico := true;
    new.rechazado := false;
  end if;
  return new;
end;
$$;
create trigger perfumes_publicar
  before insert or update on public.perfumes
  for each row execute function public.publicar_verificado();

-- ---------- Avisos al administrador ----------
alter table public.avisos drop constraint avisos_tipo_check;
alter table public.avisos add constraint avisos_tipo_check check (tipo in (
  'suspendido', 'reactivado', 'apelacion_rechazada', 'apelacion_nueva', 'perfume_aprobado',
  'perfume_pendiente', 'reporte_nuevo'
));

-- Uno sin leer alcanza: no se acumulan
create function public.avisar_administradores(p_tipo text)
returns void
language sql
security definer set search_path = ''
as $$
  insert into public.avisos (usuario_id, tipo)
  select a.usuario_id, p_tipo from public.administradores a
  where not exists (
    select 1 from public.avisos v
    where v.usuario_id = a.usuario_id and v.tipo = p_tipo and not v.leido
  );
$$;
revoke execute on function public.avisar_administradores(text)
  from public, anon, authenticated;

create function public.avisar_pendiente()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  if new.creado_por is not null and new.estado <> 'verificado' then
    perform public.avisar_administradores('perfume_pendiente');
  end if;
  return new;
end;
$$;
revoke execute on function public.avisar_pendiente() from public, anon, authenticated;
create trigger perfumes_pendiente
  after insert on public.perfumes
  for each row execute function public.avisar_pendiente();

-- ---------- Revisión: rechazar y editar ----------
-- Rechazar no borra: quien lo cargó lo sigue teniendo, pero no pasa al catálogo
create function public.admin_rechazar(p_id uuid)
returns void
language plpgsql
security definer set search_path = ''
as $$
begin
  if not public.es_admin() then
    raise exception 'no_autorizado';
  end if;
  update public.perfumes set rechazado = true where id = p_id and not publico;
end;
$$;

create or replace function public.admin_pendientes()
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
    where p.estado <> 'verificado' and p.creado_por is not null and not p.rechazado
    order by p.creado_en desc
    limit 50;
end;
$$;

-- El total "sin revisar" tampoco cuenta los rechazados
alter function public.admin_resumen() rename to admin_resumen_base;
revoke execute on function public.admin_resumen_base() from public, anon, authenticated;
create function public.admin_resumen()
returns jsonb
language plpgsql
stable
security definer set search_path = ''
as $$
begin
  return public.admin_resumen_base() || jsonb_build_object(
    'sin_revisar',
    (select count(*) from public.perfumes
     where estado <> 'verificado' and creado_por is not null and not rechazado)
  );
end;
$$;

-- Todo el catálogo, incluido lo que todavía no es público
create function public.admin_catalogo(p_buscar text[])
returns table (
  id uuid, marca text, nombre text, concentracion text, familias text[], acordes text[],
  intensidad text, publico boolean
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
      p.intensidad, p.publico
    from public.perfumes p
    where not exists (
      select 1 from unnest(p_buscar) as word
      where position(word in p.marca_normalizada || ' ' || p.nombre_normalizado) = 0
    )
    order by p.marca_normalizada, p.nombre_normalizado
    limit 20;
end;
$$;

-- Corregir cualquier perfume. No cambia si es público o no
create function public.admin_editar(
  p_id uuid, p_marca text, p_nombre text,
  p_marca_normalizada text, p_nombre_normalizado text, p_concentracion text,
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
    concentracion = p_concentracion, familias = p_familias, acordes = p_acordes,
    intensidad = p_intensidad
  where id = p_id;
end;
$$;

-- ---------- Reportes de errores escritos por la gente ----------
create table public.reportes (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null references auth.users (id) on delete cascade,
  mensaje text not null check (length(mensaje) between 10 and 500),
  creado_en timestamptz not null default now()
);
alter table public.reportes enable row level security;
revoke all on public.reportes from anon, authenticated;
grant all on public.reportes to service_role;

create function public.reportar(p_mensaje text)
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
  if (select count(*) from public.reportes
      where usuario_id = yo and creado_en > now() - interval '1 day') >= 5 then
    raise exception 'limite_reportes';
  end if;
  insert into public.reportes (usuario_id, mensaje) values (yo, trim(p_mensaje));
  perform public.avisar_administradores('reporte_nuevo');
end;
$$;

create function public.admin_reportes()
returns table (id uuid, email text, mensaje text, creado_en timestamptz)
language plpgsql
stable
security definer set search_path = ''
as $$
begin
  if not public.es_admin() then
    raise exception 'no_autorizado';
  end if;
  return query
    select r.id, u.email::text, r.mensaje, r.creado_en
    from public.reportes r join auth.users u on u.id = r.usuario_id
    order by r.creado_en desc
    limit 50;
end;
$$;

create function public.admin_borrar_reporte(p_id uuid)
returns void
language plpgsql
security definer set search_path = ''
as $$
begin
  if not public.es_admin() then
    raise exception 'no_autorizado';
  end if;
  delete from public.reportes where id = p_id;
end;
$$;

-- ---------- Mi frasco: "No original" ----------
alter table public.coleccion add column no_original boolean;
alter table public.coleccion add constraint coleccion_dupe_o_no_original
  check (not (coalesce(es_dupe, false) and coalesce(no_original, false)));

-- ---------- Permisos ----------
do $$
declare
  f text;
begin
  foreach f in array array[
    'lo_tengo(uuid)', 'perfume_existente(text, text, text)', 'admin_resumen()',
    'admin_rechazar(uuid)', 'admin_catalogo(text[])',
    'admin_editar(uuid, text, text, text, text, text, text[], text[], text)',
    'reportar(text)', 'admin_reportes()', 'admin_borrar_reporte(uuid)'
  ] loop
    execute format('revoke execute on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end;
$$;
