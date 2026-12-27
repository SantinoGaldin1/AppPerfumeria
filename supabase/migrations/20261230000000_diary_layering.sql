-- Diario: una combinación se anota como una sola cosa. perfume_id es la base y encima_id
-- el que va arriba. Sin clave foránea a perfumes a propósito: con dos, la app publicada ya
-- no sabría cuál de las dos traer al pedir "perfumes".
alter table public.usos add column encima_id uuid;

-- El mismo perfume solo y combinado son dos cosas distintas; repetidos, no
alter table public.usos drop constraint usos_usuario_id_perfume_id_fecha_key;
alter table public.usos
  add constraint usos_sin_repetir
  unique nulls not distinct (usuario_id, perfume_id, encima_id, fecha);
