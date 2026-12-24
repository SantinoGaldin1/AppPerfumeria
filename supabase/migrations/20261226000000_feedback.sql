-- Opiniones sobre las recomendaciones y correcciones propias del catálogo. Cada persona ve y
-- toca solo lo suyo; el administrador ve totales sin nombres.

create table public.opiniones (
  usuario_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  perfume_id uuid not null references public.perfumes (id) on delete cascade,
  ocasion text not null check (ocasion in ('diario', 'trabajo', 'salida', 'cita', 'deporte')),
  clima text not null check (clima in ('calor', 'templado', 'frio', 'sin_dato')),
  gusta boolean not null,
  creado_en timestamptz not null default now(),
  primary key (usuario_id, perfume_id, ocasion, clima)
);

-- "Para mí este perfume es así": solo cambia lo que ve quien lo corrige
create table public.correcciones (
  usuario_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  perfume_id uuid not null references public.perfumes (id) on delete cascade,
  intensidad text not null check (intensidad in ('liviano', 'medio', 'pesado')),
  familias text[] not null check (
    cardinality(familias) between 1 and 4
    and familias <@ array['citrica', 'acuatica', 'fresca', 'floral', 'frutal',
      'especiada', 'amaderada', 'ambar', 'gourmand']
  ),
  creado_en timestamptz not null default now(),
  primary key (usuario_id, perfume_id)
);

alter table public.opiniones enable row level security;
alter table public.correcciones enable row level security;
revoke all on public.opiniones, public.correcciones from anon, authenticated;
grant select, insert, update, delete on public.opiniones, public.correcciones to authenticated;
grant all on public.opiniones, public.correcciones to service_role;

create policy "opiniones: solo las propias" on public.opiniones
  for all to authenticated
  using (usuario_id = (select auth.uid()))
  with check (usuario_id = (select auth.uid()));
create policy "correcciones: solo las propias" on public.correcciones
  for all to authenticated
  using (usuario_id = (select auth.uid()))
  with check (usuario_id = (select auth.uid()));

-- ---------- Seguimiento para el administrador ----------
create function public.admin_opiniones()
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
    'me_gusto', (select count(*) from public.opiniones where gusta),
    'no_era', (select count(*) from public.opiniones where not gusta),
    'rechazados', (
      select coalesce(jsonb_agg(t), '[]') from (
        select p.marca, p.nombre,
          count(*) filter (where not o.gusta) as no,
          count(*) filter (where o.gusta) as si
        from public.opiniones o join public.perfumes p on p.id = o.perfume_id
        group by p.id
        having count(*) filter (where not o.gusta) > 0
        order by 3 desc, 4 asc
        limit 10
      ) t
    )
  );
end;
$$;

create function public.admin_correcciones()
returns table (
  perfume_id uuid, marca text, nombre text,
  intensidad_actual text, familias_actuales text[],
  intensidad text, familias text[], personas bigint
)
language plpgsql
stable
security definer set search_path = ''
as $$
begin
  if not public.es_admin() then
    raise exception 'no_autorizado';
  end if;
  -- De cada perfume, la versión en la que más personas coinciden
  return query
    select distinct on (p.id)
      p.id, p.marca, p.nombre, p.intensidad, p.familias,
      c.intensidad, c.familias, count(*) as personas
    from public.correcciones c join public.perfumes p on p.id = c.perfume_id
    where c.creado_en > 'epoch' -- las descartadas no vuelven
    group by p.id, c.intensidad, c.familias
    order by p.id, count(*) desc;
end;
$$;

-- Aprobar pasa la corrección al catálogo; descartar solo la saca de la lista. En los dos
-- casos se borran las correcciones de ese perfume.
create function public.admin_resolver_correccion(
  p_perfume uuid, p_aprobar boolean, p_intensidad text, p_familias text[]
)
returns void
language plpgsql
security definer set search_path = ''
as $$
begin
  if not public.es_admin() then
    raise exception 'no_autorizado';
  end if;
  if p_aprobar then
    update public.perfumes
    set intensidad = p_intensidad, familias = p_familias, actualizado_en = now()
    where id = p_perfume;
    delete from public.correcciones where perfume_id = p_perfume;
  else
    -- Quien lo corrigió sigue viéndolo a su manera: solo deja de aparecer acá
    update public.correcciones set creado_en = 'epoch' where perfume_id = p_perfume;
  end if;
end;
$$;

revoke execute on function public.admin_opiniones() from public, anon;
revoke execute on function public.admin_correcciones() from public, anon;
revoke execute on function public.admin_resolver_correccion(uuid, boolean, text, text[])
  from public, anon;
grant execute on function public.admin_opiniones() to authenticated;
grant execute on function public.admin_correcciones() to authenticated;
grant execute on function public.admin_resolver_correccion(uuid, boolean, text, text[])
  to authenticated;
