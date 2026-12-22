-- Esquema inicial de FragApp: tablas, permisos y Row Level Security (RLS).
-- Regla general: sin sesión no se puede ver ni tocar nada.
-- Cada tabla necesita dos cosas: GRANT (qué operaciones existen para el rol)
-- y políticas RLS (sobre qué filas).

-- ---------- Catálogo compartido de perfumes ----------
create table public.perfumes (
  id uuid primary key default gen_random_uuid(),
  marca text not null check (marca <> ''),
  nombre text not null check (nombre <> ''),
  -- Versiones en minúsculas y sin tildes, para buscar y evitar duplicados
  marca_normalizada text not null,
  nombre_normalizado text not null,
  -- Vacío si no se conoce (con null, el "unique" no detectaría duplicados)
  concentracion text not null default '',
  familias text[] not null default '{}',
  acordes text[] not null default '{}',
  intensidad text not null check (intensidad in ('liviano', 'medio', 'pesado')),
  notas text[],
  fuente text not null default 'editado_por_usuario'
    check (fuente in ('verificado', 'estimado_ia', 'editado_por_usuario')),
  estado text not null default 'sin_verificar'
    check (estado in ('sin_verificar', 'confirmado_por_usuario', 'verificado')),
  creado_por uuid default auth.uid() references auth.users (id) on delete set null,
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now(),
  unique (marca_normalizada, nombre_normalizado, concentracion)
);

-- ---------- Perfil de cada usuario ----------
create table public.perfiles (
  id uuid primary key references auth.users (id) on delete cascade,
  nombre text,
  ciudad text,
  latitud double precision check (latitud between -90 and 90),
  longitud double precision check (longitud between -180 and 180)
);

-- ---------- Colección personal ----------
create table public.coleccion (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  perfume_id uuid not null references public.perfumes (id),
  foto text,
  nota_personal text,
  agregado_en timestamptz not null default now(),
  unique (usuario_id, perfume_id)
);

-- ---------- Contador diario de búsquedas con IA ----------
create table public.busquedas_ia (
  usuario_id uuid not null references auth.users (id) on delete cascade,
  fecha date not null default current_date,
  cantidad integer not null default 0 check (cantidad >= 0),
  primary key (usuario_id, fecha)
);

-- ---------- Row Level Security ----------
alter table public.perfumes enable row level security;
alter table public.perfiles enable row level security;
alter table public.coleccion enable row level security;
alter table public.busquedas_ia enable row level security;

-- ---------- Permisos ----------
revoke all on public.perfumes, public.perfiles, public.coleccion, public.busquedas_ia
  from anon, authenticated;

grant select, insert, update on public.perfumes to authenticated;
grant select, update on public.perfiles to authenticated;
grant select, insert, update, delete on public.coleccion to authenticated;
-- Solo lectura: si el usuario pudiera escribir, se reiniciaría su propio límite
grant select on public.busquedas_ia to authenticated;
-- El backend (clave secreta) puede todo
grant all on public.perfumes, public.perfiles, public.coleccion, public.busquedas_ia
  to service_role;

-- ---------- Políticas ----------
create policy "perfumes: ver" on public.perfumes
  for select to authenticated using (true);

-- Nadie puede marcar como verificado lo que carga
create policy "perfumes: crear" on public.perfumes
  for insert to authenticated
  with check (
    creado_por = (select auth.uid()) and estado <> 'verificado' and fuente <> 'verificado'
  );

-- Solo quien lo creó puede corregirlo, y mientras no esté verificado
create policy "perfumes: editar los propios" on public.perfumes
  for update to authenticated
  using (creado_por = (select auth.uid()) and estado <> 'verificado')
  with check (
    creado_por = (select auth.uid()) and estado <> 'verificado' and fuente <> 'verificado'
  );

create policy "perfiles: ver el propio" on public.perfiles
  for select to authenticated using (id = (select auth.uid()));

create policy "perfiles: editar el propio" on public.perfiles
  for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

create policy "coleccion: solo la propia" on public.coleccion
  for all to authenticated
  using (usuario_id = (select auth.uid()))
  with check (usuario_id = (select auth.uid()));

create policy "busquedas_ia: ver las propias" on public.busquedas_ia
  for select to authenticated using (usuario_id = (select auth.uid()));

-- ---------- Triggers ----------
-- Crea el perfil apenas se registra un usuario
create function public.crear_perfil()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.perfiles (id, nombre)
  values (new.id, new.raw_user_meta_data ->> 'name');
  return new;
end;
$$;

revoke execute on function public.crear_perfil() from public, anon, authenticated;

create trigger al_registrar_usuario
  after insert on auth.users
  for each row execute function public.crear_perfil();

-- Mantiene actualizado_en al día
create function public.marcar_actualizado()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.actualizado_en = now();
  return new;
end;
$$;

create trigger perfumes_actualizado
  before update on public.perfumes
  for each row execute function public.marcar_actualizado();
