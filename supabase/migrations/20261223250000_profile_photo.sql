-- Foto de perfil elegida por el usuario: una miniatura, con el mismo límite que las de la
-- colección. El nombre ya existía (perfiles.nombre).
alter table public.perfiles add column foto text;
alter table public.perfiles
  add constraint perfiles_foto_miniatura
  check (foto is null or (foto ~ '^data:image/(jpeg|png|webp);base64,' and length(foto) <= 400000));
