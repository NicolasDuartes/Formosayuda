-- Esquema de Ayuda Formosa, parte 9.
-- Quien publicó un contacto puede modificarlo usando su código secreto, sin cuenta.
-- No se puede modificar si ya participó de una entrega.

-- Devuelve los datos editables del contacto si el código es válido y sigue publicado
create function public.obtener_contacto(p_codigo uuid)
returns table (
  nombre text, whatsapp text, categorias text[], modalidad text,
  barrios text[], nombre_lugar text, direccion_lugar text,
  medios_traslado text[], matricula text, disponibilidad text
)
language sql stable security definer set search_path = '' as $$
  select nombre, whatsapp, categorias, modalidad, barrios, nombre_lugar,
         direccion_lugar, medios_traslado, matricula, disponibilidad
  from public.contactos
  where codigo_borrado = p_codigo and estado = 'publicado';
$$;

-- Actualiza el contacto por código privado, excepto si ya participó de una entrega
create function public.editar_contacto(
  p_codigo uuid, p_nombre text, p_whatsapp text, p_categorias text[],
  p_modalidad text, p_barrios text[], p_nombre_lugar text,
  p_direccion_lugar text, p_medios_traslado text[], p_matricula text,
  p_disponibilidad text
) returns boolean
language plpgsql security definer set search_path = '' as $$
declare v_id bigint;
begin
  select id into v_id from public.contactos
  where codigo_borrado = p_codigo and estado = 'publicado';
  if v_id is null then return false; end if;

  if exists (select 1 from public.asignaciones where contacto_id = v_id) then
    raise exception 'Este contacto ya participó de una entrega y no se puede modificar';
  end if;

  update public.contactos
  set nombre = p_nombre, whatsapp = p_whatsapp, categorias = p_categorias,
      modalidad = p_modalidad, barrios = p_barrios,
      nombre_lugar = nullif(trim(p_nombre_lugar), ''),
      direccion_lugar = nullif(trim(p_direccion_lugar), ''),
      medios_traslado = p_medios_traslado,
      matricula = nullif(trim(p_matricula), ''),
      disponibilidad = p_disponibilidad
  where id = v_id;
  return true;
end;
$$;

-- Habilita ambas RPCs al público sin exponer el código de borrado
revoke execute on function public.obtener_contacto, public.editar_contacto from public;
grant execute on function public.obtener_contacto, public.editar_contacto to anon, authenticated;
