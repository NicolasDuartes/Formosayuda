-- Esquema de Ayuda Formosa, parte 13.
-- Quien agrega un centro recibe un código secreto para editarlo o borrarlo, sin cuenta.
-- La coordinación puede hacerlo con cualquier centro, desde el panel.

alter table public.centros add column codigo_edicion uuid unique;
grant insert (codigo_edicion) on public.centros to anon;

-- Devuelve los datos editables del centro. Si está oculto, solo lo abre la coordinación
create function public.obtener_centro(p_codigo uuid)
returns table (nombre text, tipo text, direccion text, horario text, recibe text)
language sql stable security definer set search_path = '' as $$
  select nombre, tipo, direccion, horario, recibe
  from public.centros
  where codigo_edicion = p_codigo and (visible or public.es_coordinador());
$$;

-- Guarda los cambios y actualiza la fecha que se muestra en la web
create function public.editar_centro(
  p_codigo uuid, p_nombre text, p_tipo text, p_direccion text, p_horario text, p_recibe text
) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  if nullif(trim(p_nombre), '') is null or nullif(trim(p_tipo), '') is null
     or nullif(trim(p_direccion), '') is null then
    raise exception 'Completá nombre, tipo y dirección.';
  end if;

  update public.centros
  set nombre = trim(p_nombre), tipo = trim(p_tipo), direccion = trim(p_direccion),
      horario = trim(p_horario), recibe = trim(p_recibe), actualizado_el = current_date
  where codigo_edicion = p_codigo and (visible or public.es_coordinador());
  return found;
end;
$$;

create function public.borrar_centro(p_codigo uuid) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  delete from public.centros where codigo_edicion = p_codigo;
  return found;
end;
$$;

revoke execute on function public.obtener_centro, public.editar_centro, public.borrar_centro from public;
grant execute on function public.obtener_centro, public.editar_centro, public.borrar_centro to anon, authenticated;

-- El público ve los centros, pero nunca el código
revoke select on public.centros from anon;
grant select (id, nombre, tipo, localidad, direccion, horario, recibe, actualizado_el, visible) on public.centros to anon;

-- Los centros que ya estaban también reciben un código, para editarlos desde el panel
update public.centros set codigo_edicion = gen_random_uuid() where codigo_edicion is null;
alter table public.centros alter column codigo_edicion set default gen_random_uuid();
