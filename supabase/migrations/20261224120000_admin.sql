-- Panel de administrador. El permiso se comprueba acá, en la base: esconder el botón en la
-- app no protege nada. Solo devuelve totales y el catálogo compartido: nunca fotos, notas
-- ni el Diario de nadie.

-- A esta tabla solo se la llena desde el panel de Supabase (ver supabase/admin/).
create table public.administradores (
  usuario_id uuid primary key references auth.users (id) on delete cascade
);
alter table public.administradores enable row level security;
revoke all on public.administradores from anon, authenticated;
grant all on public.administradores to service_role;

create function public.es_admin()
returns boolean
language sql
stable
security definer set search_path = ''
as $$
  select exists (
    select 1 from public.administradores where usuario_id = (select auth.uid())
  );
$$;

create function public.admin_resumen()
returns jsonb
language plpgsql
stable
security definer set search_path = ''
as $$
begin
  if not public.es_admin() then
    raise exception 'no_autorizado';
  end if;
  return jsonb_build_object(
    'usuarios', (select count(*) from auth.users),
    'usuarios_nuevos',
      (select count(*) from auth.users where created_at > now() - interval '7 days'),
    'usuarios_activos',
      (select count(*) from auth.users where last_sign_in_at > now() - interval '7 days'),
    'guardados', (select count(*) from public.coleccion),
    'catalogo', (select count(*) from public.perfumes),
    'sin_revisar',
      (select count(*) from public.perfumes
       where estado <> 'verificado' and creado_por is not null),
    'lecturas_hoy',
      (select coalesce(sum(cantidad), 0) from public.lecturas_etiqueta
       where fecha = current_date),
    'busquedas_hoy',
      (select coalesce(sum(cantidad), 0) from public.busquedas_ia
       where fecha = current_date),
    'base_bytes', pg_database_size(current_database()),
    'populares', (
      select coalesce(jsonb_agg(top), '[]'::jsonb) from (
        select p.marca, p.nombre, count(*) as veces
        from public.coleccion c join public.perfumes p on p.id = c.perfume_id
        group by p.id order by veces desc, p.nombre limit 5
      ) as top
    )
  );
end;
$$;

-- Perfumes cargados por la gente que todavía nadie revisó
create function public.admin_pendientes()
returns table (
  id uuid, marca text, nombre text, concentracion text, creado_en timestamptz, usos bigint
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
    select p.id, p.marca, p.nombre, p.concentracion, p.creado_en,
      (select count(*) from public.coleccion c where c.perfume_id = p.id)
    from public.perfumes p
    where p.estado <> 'verificado' and p.creado_por is not null
    order by p.creado_en desc
    limit 50;
end;
$$;

-- Dar por bueno un perfume, corrigiendo marca y nombre si hace falta
create function public.admin_aprobar(
  p_id uuid, p_marca text, p_nombre text,
  p_marca_normalizada text, p_nombre_normalizado text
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
    estado = 'verificado', fuente = 'verificado'
  where id = p_id;
end;
$$;

-- Borrar basura del catálogo. Si alguien lo tiene guardado no se borra: perdería sus datos
create function public.admin_borrar(p_id uuid)
returns boolean
language plpgsql
security definer set search_path = ''
as $$
begin
  if not public.es_admin() then
    raise exception 'no_autorizado';
  end if;
  if exists (select 1 from public.coleccion where perfume_id = p_id)
    or exists (select 1 from public.deseados where perfume_id = p_id)
    or exists (select 1 from public.usos where perfume_id = p_id) then
    return false;
  end if;
  delete from public.perfumes where id = p_id;
  return true;
end;
$$;

revoke execute on function public.es_admin() from public, anon;
revoke execute on function public.admin_resumen() from public, anon;
revoke execute on function public.admin_pendientes() from public, anon;
revoke execute on function public.admin_aprobar(uuid, text, text, text, text)
  from public, anon;
revoke execute on function public.admin_borrar(uuid) from public, anon;
grant execute on function public.es_admin() to authenticated;
grant execute on function public.admin_resumen() to authenticated;
grant execute on function public.admin_pendientes() to authenticated;
grant execute on function public.admin_aprobar(uuid, text, text, text, text)
  to authenticated;
grant execute on function public.admin_borrar(uuid) to authenticated;
