-- Las fotos de la colección pasan a Supabase Storage: dentro de la base viajaban todas en
-- cada carga y la llenaban enseguida. La base guarda solo la ruta.
-- El depósito es público (se sirven con caché, sin firmar cada una) pero no se puede
-- listar y los nombres son imposibles de adivinar.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('fotos', 'fotos', true, 400000, array['image/webp', 'image/png', 'image/jpeg'])
on conflict (id) do nothing;

-- Cuántas fotos tiene quien pregunta, para ponerle un tope
create function public.mis_fotos()
returns bigint
language sql
stable
security definer set search_path = ''
as $$
  select count(*) from storage.objects
  where bucket_id = 'fotos' and name like (select auth.uid())::text || '/%';
$$;
revoke execute on function public.mis_fotos() from public, anon;
grant execute on function public.mis_fotos() to authenticated;

-- Cada uno sube, ve y borra solo dentro de su carpeta (la primera parte de la ruta)
create policy "fotos: subir las propias" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'fotos'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and (select public.mis_fotos()) < 1000
  );
create policy "fotos: ver las propias" on storage.objects
  for select to authenticated
  using (bucket_id = 'fotos' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "fotos: borrar las propias" on storage.objects
  for delete to authenticated
  using (bucket_id = 'fotos' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- "foto" acepta la ruta de un archivo propio, además de la miniatura de antes
alter table public.coleccion drop constraint coleccion_foto_miniatura;
alter table public.coleccion
  add constraint coleccion_foto_miniatura check (
    foto is null
    or (foto ~ '^data:image/(jpeg|png|webp);base64,' and length(foto) <= 400000)
    or foto ~ ('^' || usuario_id::text || '/[0-9a-f-]{36}\.(webp|png|jpg)$')
  );
