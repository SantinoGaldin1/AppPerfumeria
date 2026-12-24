-- Programa la revisión de cada minuto que manda las notificaciones.
-- Reemplazá TU_PROYECTO (la parte de la URL antes de .supabase.co) y TU_CRON_SECRET
-- (lo muestra scripts/vapid.mjs) y corrélo en Supabase → SQL Editor.
-- No guardes este archivo con el secreto puesto.
create extension if not exists pg_cron;
create extension if not exists pg_net;

select cron.schedule(
  'fragapp-notify',
  '* * * * *',
  $$
  select net.http_post(
    url := 'https://TU_PROYECTO.supabase.co/functions/v1/notify',
    headers := jsonb_build_object('x-cron-secret', 'TU_CRON_SECRET')
  );
  $$
);
