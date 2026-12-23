-- Wishlist: perfumes que el usuario quiere comprar. Misma forma que coleccion,
-- apuntando al catálogo compartido.
create table public.deseados (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  perfume_id uuid not null references public.perfumes (id),
  nota_personal text,
  agregado_en timestamptz not null default now(),
  unique (usuario_id, perfume_id)
);

alter table public.deseados enable row level security;

revoke all on public.deseados from anon, authenticated;
grant select, insert, delete on public.deseados to authenticated;
grant all on public.deseados to service_role;

create policy "deseados: solo los propios" on public.deseados
  for all to authenticated
  using (usuario_id = (select auth.uid()))
  with check (usuario_id = (select auth.uid()));
