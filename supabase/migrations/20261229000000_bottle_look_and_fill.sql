-- Dibujo del frasco (forma y color) y límite propio para "Completar con IA".

-- El del catálogo lo pone quien carga el perfume (o la IA); vacío = automático
alter table public.perfumes
  add column forma text not null default '' check (char_length(forma) <= 30),
  add column color text not null default '' check (char_length(color) <= 30);
-- Lo que cada persona eligió para su frasco
alter table public.coleccion
  add column forma text check (char_length(forma) <= 30),
  add column color text check (char_length(color) <= 30),
  -- true: dibujo en vez de su foto. Vacío: lo que diga la preferencia general
  add column ver_dibujo boolean;

create table public.completados_ia (
  usuario_id uuid not null references auth.users (id) on delete cascade,
  fecha date not null default current_date,
  cantidad integer not null default 0 check (cantidad >= 0),
  primary key (usuario_id, fecha)
);
-- Sin políticas ni permisos para usuarios: solo la toca el backend
alter table public.completados_ia enable row level security;
revoke all on public.completados_ia from anon, authenticated;
grant all on public.completados_ia to service_role;

-- Igual que las otras cuotas: tope por persona, tope de toda la app y nada a suspendidos
create function public.registrar_completado(p_usuario uuid, p_maximo integer)
returns boolean
language plpgsql
set search_path = ''
as $$
begin
  if exists (select 1 from public.suspendidos where usuario_id = p_usuario) or (
    select coalesce(sum(cantidad), 0) from public.completados_ia
    where fecha = current_date
  ) >= 200 then
    return false;
  end if;
  insert into public.completados_ia as c (usuario_id, cantidad)
  values (p_usuario, 1)
  on conflict (usuario_id, fecha)
    do update set cantidad = c.cantidad + 1 where c.cantidad < p_maximo;
  return found;
end;
$$;
revoke execute on function public.registrar_completado(uuid, integer)
  from public, anon, authenticated;
grant execute on function public.registrar_completado(uuid, integer) to service_role;
