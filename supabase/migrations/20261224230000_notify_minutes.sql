-- La hora de las notificaciones ahora admite minutos (se guarda como minuto del día,
-- 0 a 1439) y los avisos de suspensión y apelación también llegan al celular.

alter table public.suscripciones drop constraint suscripciones_hora_check;
alter table public.suscripciones drop constraint suscripciones_hora_admin_check;
update public.suscripciones set hora = hora * 60, hora_admin = hora_admin * 60;
alter table public.suscripciones rename column hora to minuto;
alter table public.suscripciones rename column hora_admin to minuto_admin;
alter table public.suscripciones
  add constraint suscripciones_minuto check (minuto between 0 and 1439),
  add constraint suscripciones_minuto_admin check (minuto_admin between 0 and 1439);

drop function public.guardar_suscripcion(text, text, text, int, int, text);
create function public.guardar_suscripcion(
  p_endpoint text, p_p256dh text, p_auth text,
  p_minuto int, p_minuto_admin int, p_zona text
)
returns void
language plpgsql
security definer set search_path = ''
as $$
declare
  yo uuid := (select auth.uid());
begin
  if yo is null then
    raise exception 'no_autorizado';
  end if;
  if (select count(*) from public.suscripciones
      where usuario_id = yo and endpoint <> p_endpoint) >= 10 then
    raise exception 'limite_dispositivos';
  end if;
  insert into public.suscripciones as s
    (endpoint, usuario_id, p256dh, auth, minuto, minuto_admin, zona)
  values (p_endpoint, yo, p_p256dh, p_auth, p_minuto, p_minuto_admin, p_zona)
  on conflict (endpoint) do update set
    usuario_id = yo, p256dh = excluded.p256dh, auth = excluded.auth,
    minuto = excluded.minuto, minuto_admin = excluded.minuto_admin, zona = excluded.zona,
    -- Si cambia la hora, puede volver a avisar hoy
    ultimo = case when s.minuto is distinct from excluded.minuto then null
      else s.ultimo end,
    ultimo_admin = case
      when s.minuto_admin is distinct from excluded.minuto_admin then null
      else s.ultimo_admin end;
end;
$$;
revoke execute on function
  public.guardar_suscripcion(text, text, text, int, int, text) from public, anon;
grant execute on function
  public.guardar_suscripcion(text, text, text, int, int, text) to authenticated;

-- Para mandar cada aviso una sola vez; los anteriores no se mandan
alter table public.avisos add column enviado boolean not null default false;
update public.avisos set enviado = true;

-- La tarea pasa a correr cada minuto (solo cambia el horario, el secreto queda igual) y
-- se limpia su historial para que no crezca sin fin. Sin pg_cron (base de pruebas) se omite.
do $$
begin
  if to_regclass('cron.job') is not null then
    execute $q$
      select cron.alter_job(jobid, schedule => '* * * * *')
      from cron.job where jobname = 'fragapp-notify'
    $q$;
    execute $q$
      select cron.schedule(
        'fragapp-clean', '30 4 * * *',
        'delete from cron.job_run_details where end_time < now() - interval ''3 days'''
      )
    $q$;
  end if;
end $$;
