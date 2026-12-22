-- Límite diario de lecturas de etiqueta con IA, para cuidar la cuota gratuita.
create table public.lecturas_etiqueta (
  usuario_id uuid not null references auth.users (id) on delete cascade,
  fecha date not null default current_date,
  cantidad integer not null default 0 check (cantidad >= 0),
  primary key (usuario_id, fecha)
);

-- Sin políticas ni permisos para usuarios: solo la toca el backend
alter table public.lecturas_etiqueta enable row level security;
revoke all on public.lecturas_etiqueta from anon, authenticated;
grant all on public.lecturas_etiqueta to service_role;

-- Suma una lectura y devuelve false si el usuario ya llegó al máximo del día.
-- Todo en una sola sentencia: dos pedidos a la vez no pueden pasarse del límite.
create function public.registrar_lectura(p_usuario uuid, p_maximo integer)
returns boolean
language plpgsql
set search_path = ''
as $$
begin
  insert into public.lecturas_etiqueta as l (usuario_id, cantidad)
  values (p_usuario, 1)
  on conflict (usuario_id, fecha)
    do update set cantidad = l.cantidad + 1 where l.cantidad < p_maximo;
  return found;
end;
$$;

revoke execute on function public.registrar_lectura(uuid, integer)
  from public, anon, authenticated;
grant execute on function public.registrar_lectura(uuid, integer) to service_role;
