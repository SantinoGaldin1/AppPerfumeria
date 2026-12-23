-- La foto de la colección es una miniatura JPEG: se limita tipo y tamaño también en la base,
-- por si alguien saltea la app.
alter table public.coleccion
  add constraint coleccion_foto_miniatura
  check (foto is null or (foto like 'data:image/jpeg;base64,%' and length(foto) <= 200000));
