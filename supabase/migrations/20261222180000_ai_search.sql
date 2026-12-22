-- Límite diario de "Buscar con IA". La tabla busquedas_ia ya existe.
-- Suma una búsqueda y devuelve false si el usuario ya llegó al máximo del día.
create function public.registrar_busqueda(p_usuario uuid, p_maximo integer)
returns boolean
language plpgsql
set search_path = ''
as $$
begin
  insert into public.busquedas_ia as b (usuario_id, cantidad)
  values (p_usuario, 1)
  on conflict (usuario_id, fecha)
    do update set cantidad = b.cantidad + 1 where b.cantidad < p_maximo;
  return found;
end;
$$;

-- Solo la puede llamar el backend
revoke execute on function public.registrar_busqueda(uuid, integer)
  from public, anon, authenticated;
grant execute on function public.registrar_busqueda(uuid, integer) to service_role;
