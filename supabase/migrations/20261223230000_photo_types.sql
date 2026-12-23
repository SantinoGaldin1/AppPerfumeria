-- La miniatura puede ser WebP o PNG (imágenes sin fondo), además de JPEG.
alter table public.coleccion drop constraint if exists coleccion_foto_miniatura;
alter table public.coleccion
  add constraint coleccion_foto_miniatura
  check (foto is null or (foto ~ '^data:image/(jpeg|png|webp);base64,' and length(foto) <= 400000));
