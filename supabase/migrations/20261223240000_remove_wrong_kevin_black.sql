-- Corrige un dato cargado a mano: un "Kevin Black" con notas lavanda, whisky y vainilla que
-- no corresponde a ese perfume. El Kevin Black del catálogo inicial no se toca.
do $$
declare
  wrong uuid[];
begin
  select coalesce(array_agg(id), '{}') into wrong
  from public.perfumes p
  where p.marca_normalizada = 'kevin'
    and p.nombre_normalizado in ('black', 'kevin black')
    and cardinality(p.acordes) = 3
    and exists (select 1 from unnest(p.acordes) a where lower(a) = 'lavanda')
    and exists (select 1 from unnest(p.acordes) a where lower(a) like 'whisk%')
    and exists (select 1 from unnest(p.acordes) a where lower(a) = 'vainilla');

  -- Primero lo que apunta a ese perfume
  delete from public.usos where perfume_id = any(wrong);
  delete from public.deseados where perfume_id = any(wrong);
  delete from public.coleccion where perfume_id = any(wrong);
  delete from public.perfumes where id = any(wrong);
  raise notice 'Perfumes borrados: %', cardinality(wrong);
end $$;
