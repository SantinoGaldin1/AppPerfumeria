-- Dar acceso al panel de administrador. Reemplazá TU_CORREO y corré esto en
-- Supabase → SQL Editor. No guardes el archivo con tu correo puesto.
insert into public.administradores (usuario_id)
select id from auth.users where email = 'TU_CORREO'
on conflict do nothing;
