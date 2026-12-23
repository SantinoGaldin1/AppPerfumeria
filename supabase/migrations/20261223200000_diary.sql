-- Diario: qué perfume se usó cada día. La fecha la manda la app, en hora local
-- (la del servidor es UTC y de noche ya sería "mañana").
create table public.usos (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  perfume_id uuid not null references public.perfumes (id),
  fecha date not null,
  creado_en timestamptz not null default now(),
  unique (usuario_id, perfume_id, fecha)
);

alter table public.usos enable row level security;

revoke all on public.usos from anon, authenticated;
grant select, insert, delete on public.usos to authenticated;
grant all on public.usos to service_role;

create policy "usos: solo los propios" on public.usos
  for all to authenticated
  using (usuario_id = (select auth.uid()))
  with check (usuario_id = (select auth.uid()));
