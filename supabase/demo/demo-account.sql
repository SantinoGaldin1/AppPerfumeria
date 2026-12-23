-- Datos de ejemplo para una cuenta de prueba: 15 perfumes, Wishlist, Diario y ciudad.
-- Primero registrá la cuenta en la app con este email y después corré:
--   npx supabase db query --remote -f supabase/demo/demo-account.sql
-- Se puede correr varias veces. No toca ninguna otra cuenta.
do $$
declare
  demo uuid;
  item record;
  owned uuid[] := '{}';
  wanted uuid;
  day int;
begin
  select id into demo from auth.users where email = 'santugaldin8+demo@gmail.com';
  if demo is null then
    raise exception 'No existe la cuenta de prueba: registrala primero en la app';
  end if;

  update public.perfiles
  set nombre = 'Cuenta demo', ciudad = 'Buenos Aires, Argentina',
      latitud = -34.6132, longitud = -58.3772
  where id = demo;

  for item in
    select * from (values
      ('dior', 'sauvage'), ('chanel', 'bleu de chanel'), ('giorgio armani', 'acqua di gio'),
      ('paco rabanne', '1 million'), ('jean paul gaultier', 'le male'), ('versace', 'eros'),
      ('yves saint laurent', 'libre'), ('dolce & gabbana', 'light blue'),
      ('antonio banderas', 'the golden secret'), ('kevin', 'black'), ('colbert', 'noir'),
      ('bross london', 'gold'), ('lattafa', 'khamrah'), ('armaf', 'club de nuit intense man'),
      ('carolina herrera', 'good girl')
    ) as wanted_list (marca, nombre)
  loop
    select p.id into wanted from public.perfumes p
    where p.marca_normalizada = item.marca and p.nombre_normalizado = item.nombre
    order by p.concentracion limit 1;
    if wanted is not null then
      owned := owned || wanted;
      insert into public.coleccion (usuario_id, perfume_id) values (demo, wanted)
      on conflict do nothing;
    end if;
  end loop;

  insert into public.deseados (usuario_id, perfume_id)
  select demo, p.id from public.perfumes p
  where (p.marca_normalizada, p.nombre_normalizado) in
    (('creed', 'aventus'), ('tom ford', 'oud wood'), ('jean paul gaultier', 'le beau'))
    and not (p.id = any(owned))
  on conflict do nothing;

  -- Tres semanas de Diario; algunos perfumes se repiten más que otros
  if cardinality(owned) > 0 then
    for day in 0..20 loop
      continue when day in (4, 11, 17); -- días sin anotar
      insert into public.usos (usuario_id, perfume_id, fecha)
      values (
        demo,
        owned[1 + (case when day % 3 = 0 then day % 4 else (day * 7) % cardinality(owned) end)],
        current_date - day
      )
      on conflict do nothing;
    end loop;
  end if;

  raise notice 'Cuenta de prueba lista: % perfumes', cardinality(owned);
end $$;
