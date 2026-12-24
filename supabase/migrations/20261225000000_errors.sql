-- Errores de la app, para enterarse sin esperar a que alguien avise. Cualquiera puede
-- anotar uno (también sin sesión: el fallo puede estar en el inicio de sesión), por eso
-- hay topes. Solo el administrador los lee. No se guarda quién fue.
create table public.errores (
  id bigint generated always as identity primary key,
  mensaje text not null check (length(mensaje) <= 300),
  detalle text not null default '' check (length(detalle) <= 1000),
  ruta text not null default '' check (length(ruta) <= 100),
  creado_en timestamptz not null default now()
);
alter table public.errores enable row level security;
revoke all on public.errores from anon, authenticated;
grant all on public.errores to service_role;

create function public.registrar_error(p_mensaje text, p_detalle text, p_ruta text)
returns void
language plpgsql
security definer set search_path = ''
as $$
begin
  delete from public.errores where creado_en < now() - interval '30 days';
  if (select count(*) from public.errores
      where creado_en > now() - interval '1 day') >= 300 then
    return;
  end if;
  insert into public.errores (mensaje, detalle, ruta)
  values (left(p_mensaje, 300), left(coalesce(p_detalle, ''), 1000),
    left(coalesce(p_ruta, ''), 100));
end;
$$;

create function public.admin_errores()
returns table (mensaje text, veces bigint, ruta text, ultima timestamptz)
language plpgsql
stable
security definer set search_path = ''
as $$
begin
  if not public.es_admin() then
    raise exception 'no_autorizado';
  end if;
  return query
    select e.mensaje, count(*), e.ruta, max(e.creado_en)
    from public.errores e
    group by e.mensaje, e.ruta
    order by max(e.creado_en) desc
    limit 30;
end;
$$;

create function public.admin_borrar_errores()
returns void
language plpgsql
security definer set search_path = ''
as $$
begin
  if not public.es_admin() then
    raise exception 'no_autorizado';
  end if;
  delete from public.errores where true;
end;
$$;

revoke execute on function public.registrar_error(text, text, text) from public;
grant execute on function public.registrar_error(text, text, text) to anon, authenticated;
revoke execute on function public.admin_errores() from public, anon;
revoke execute on function public.admin_borrar_errores() from public, anon;
grant execute on function public.admin_errores() to authenticated;
grant execute on function public.admin_borrar_errores() to authenticated;
