-- "Mi frasco": lo que cada persona sabe de su propio perfume. Va en coleccion (nunca en el
-- catálogo compartido), así lo protegen las mismas políticas RLS. Todo es opcional.
alter table public.coleccion
  add column es_dupe boolean,
  add column dupe_de text check (char_length(dupe_de) <= 80),
  add column duracion text check (duracion in ('corta', 'media', 'larga')),
  add column proyeccion text check (proyeccion in ('suave', 'moderada', 'fuerte'));

-- Las opiniones de la noche se guardan aparte de las del día
alter table public.opiniones drop constraint opiniones_ocasion_check;
alter table public.opiniones
  add constraint opiniones_ocasion_check
  check (ocasion in ('diario', 'noche', 'trabajo', 'salida', 'cita', 'deporte'));
