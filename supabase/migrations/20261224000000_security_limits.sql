-- Refuerzos de seguridad. La app ya valida los formularios, pero cualquiera con una cuenta
-- puede hablarle a la base sin pasar por la app: por eso las reglas se repiten acá.
-- "not valid": se exigen desde ahora, sin frenar la migración por filas viejas.

-- ---------- Largo y contenido de lo que se guarda ----------
alter table public.perfumes
  add constraint perfumes_largos check (
    length(marca) <= 80
    and length(nombre) <= 80
    and length(marca_normalizada) <= 80
    and length(nombre_normalizado) <= 80
    and length(concentracion) <= 40
    and cardinality(acordes) <= 40
    and length(array_to_string(acordes, ',')) <= 400
    and cardinality(coalesce(notas, '{}')) <= 40
    and length(array_to_string(coalesce(notas, '{}'), ',')) <= 600
  ) not valid,
  -- Una familia inventada rompería la búsqueda de los demás
  add constraint perfumes_familias check (
    cardinality(familias) <= 9
    and familias <@ array['citrica', 'acuatica', 'fresca', 'floral', 'frutal',
      'especiada', 'amaderada', 'ambar', 'gourmand']
  ) not valid;

alter table public.coleccion
  add constraint coleccion_nota check (length(nota_personal) <= 500) not valid;
alter table public.deseados
  add constraint deseados_nota check (length(nota_personal) <= 500) not valid;
alter table public.perfiles
  add constraint perfiles_largos
  check (length(nombre) <= 80 and length(ciudad) <= 200) not valid;

-- El nombre llega del registro: se corta para que uno larguísimo no impida crear la cuenta
create or replace function public.crear_perfil()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.perfiles (id, nombre)
  values (new.id, left(new.raw_user_meta_data ->> 'name', 80));
  return new;
end;
$$;

-- ---------- Catálogo compartido ----------
-- Tope de perfumes nuevos por persona y por día, contra el llenado con basura
create function public.limitar_catalogo()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  -- Sin sesión son las migraciones o el servidor: no tienen tope
  if (select auth.uid()) is null then
    return new;
  end if;
  new.creado_en = now(); -- la fecha la pone la base, para que no se pueda esquivar el tope
  if (
    select count(*) from public.perfumes
    where creado_por = (select auth.uid()) and creado_en > now() - interval '1 day'
  ) >= 100 then
    raise exception 'limite_diario_catalogo';
  end if;
  return new;
end;
$$;
revoke execute on function public.limitar_catalogo() from public, anon, authenticated;
create trigger perfumes_limite
  before insert on public.perfumes
  for each row execute function public.limitar_catalogo();

-- Quien creó un perfume ya no puede cambiarlo si otra persona lo está usando
create function public.usado_por_otros(p_perfume uuid)
returns boolean
language sql
stable
security definer set search_path = ''
as $$
  select exists (
    select 1 from (
      select usuario_id from public.coleccion where perfume_id = p_perfume
      union all
      select usuario_id from public.deseados where perfume_id = p_perfume
      union all
      select usuario_id from public.usos where perfume_id = p_perfume
    ) as uso
    where usuario_id <> (select auth.uid())
  );
$$;
revoke execute on function public.usado_por_otros(uuid) from public, anon;
grant execute on function public.usado_por_otros(uuid) to authenticated;

drop policy "perfumes: editar los propios" on public.perfumes;
create policy "perfumes: editar los propios" on public.perfumes
  for update to authenticated
  using (
    creado_por = (select auth.uid())
    and estado <> 'verificado'
    and not public.usado_por_otros(id)
  )
  with check (
    creado_por = (select auth.uid()) and estado <> 'verificado' and fuente <> 'verificado'
  );

-- ---------- Cuota de la IA ----------
-- Además del tope por persona, uno para toda la app: así crear muchas cuentas no alcanza
-- para agotar la cuota gratuita de Gemini.
create or replace function public.registrar_lectura(p_usuario uuid, p_maximo integer)
returns boolean
language plpgsql
set search_path = ''
as $$
begin
  if (
    select coalesce(sum(cantidad), 0) from public.lecturas_etiqueta
    where fecha = current_date
  ) >= 400 then
    return false;
  end if;
  insert into public.lecturas_etiqueta as l (usuario_id, cantidad)
  values (p_usuario, 1)
  on conflict (usuario_id, fecha)
    do update set cantidad = l.cantidad + 1 where l.cantidad < p_maximo;
  return found;
end;
$$;

create or replace function public.registrar_busqueda(p_usuario uuid, p_maximo integer)
returns boolean
language plpgsql
set search_path = ''
as $$
begin
  if (
    select coalesce(sum(cantidad), 0) from public.busquedas_ia where fecha = current_date
  ) >= 150 then
    return false;
  end if;
  insert into public.busquedas_ia as b (usuario_id, cantidad)
  values (p_usuario, 1)
  on conflict (usuario_id, fecha)
    do update set cantidad = b.cantidad + 1 where b.cantidad < p_maximo;
  return found;
end;
$$;
