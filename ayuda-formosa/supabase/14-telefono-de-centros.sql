-- Esquema de Ayuda Formosa, parte 14.
-- Teléfono opcional en los centros. Es público: aparece el botón "Llamar".

alter table public.centros add column telefono text check (char_length(telefono) <= 40);
grant select (telefono), insert (telefono) on public.centros to anon;

drop function public.obtener_centro(uuid);
create function public.obtener_centro(p_codigo uuid)
returns table (nombre text, tipo text, direccion text, horario text, recibe text, telefono text)
language sql stable security definer set search_path = '' as $$
  select nombre, tipo, direccion, horario, recibe, telefono
  from public.centros
  where codigo_edicion = p_codigo and (visible or public.es_coordinador());
$$;

drop function public.editar_centro(uuid, text, text, text, text, text);
create function public.editar_centro(
  p_codigo uuid, p_nombre text, p_tipo text, p_direccion text, p_horario text, p_recibe text,
  p_telefono text default null
) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  if nullif(trim(p_nombre), '') is null or nullif(trim(p_tipo), '') is null
     or nullif(trim(p_direccion), '') is null then
    raise exception 'Completá nombre, tipo y dirección.';
  end if;

  update public.centros
  set nombre = trim(p_nombre), tipo = trim(p_tipo), direccion = trim(p_direccion),
      horario = trim(p_horario), recibe = trim(p_recibe), telefono = nullif(trim(p_telefono), ''),
      actualizado_el = current_date
  where codigo_edicion = p_codigo and (visible or public.es_coordinador());
  return found;
end;
$$;

revoke execute on function public.obtener_centro, public.editar_centro from public;
grant execute on function public.obtener_centro, public.editar_centro to anon, authenticated;
