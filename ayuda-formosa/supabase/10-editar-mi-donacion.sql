-- Esquema de Ayuda Formosa, parte 10.
-- Quien registró una donación recibe un código secreto para modificarla mientras siga pendiente.

-- Código secreto privado para editar la propia donación
alter table public.donaciones add column codigo_edicion uuid unique;
grant insert (codigo_edicion) on public.donaciones to anon;

-- Devuelve los datos editables de la donación mientras siga pendiente
create function public.obtener_donacion(p_codigo uuid)
returns table (
  tipos text[], cantidad int, unidad text, entrega text, zona text,
  direccion_retiro text, detalle_retiro text, nombre text, telefono text,
  descripcion text, disponibilidad text
)
language sql stable security definer set search_path = '' as $$
  select tipos, cantidad, unidad, entrega, zona, direccion_retiro,
         detalle_retiro, nombre, telefono, descripcion, disponibilidad
  from public.donaciones
  where codigo_edicion = p_codigo and estado = 'pendiente';
$$;

-- Actualiza la donación pendiente y limpia datos de retiro si no corresponden
create function public.editar_donacion(
  p_codigo uuid, p_tipos text[], p_cantidad int, p_unidad text,
  p_entrega text, p_zona text, p_direccion_retiro text, p_detalle_retiro text,
  p_nombre text, p_telefono text, p_descripcion text, p_disponibilidad text
) returns boolean
language plpgsql security definer set search_path = '' as $$
declare v_id bigint;
begin
  select id into v_id from public.donaciones
  where codigo_edicion = p_codigo and estado = 'pendiente';
  if v_id is null then return false; end if;

  if p_entrega = 'retiro-a-domicilio'
     and (nullif(trim(coalesce(p_zona, '')), '') is null
          or nullif(trim(coalesce(p_direccion_retiro, '')), '') is null) then
    raise exception 'Para retirar la donación, completá el barrio y la dirección';
  end if;

  update public.donaciones
  set tipos = p_tipos, cantidad = p_cantidad, unidad = p_unidad,
      entrega = p_entrega,
      zona = case when p_entrega = 'retiro-a-domicilio' then nullif(trim(p_zona), '') else null end,
      direccion_retiro = case when p_entrega = 'retiro-a-domicilio' then nullif(trim(p_direccion_retiro), '') else null end,
      detalle_retiro = case when p_entrega = 'retiro-a-domicilio' then nullif(trim(p_detalle_retiro), '') else null end,
      nombre = p_nombre, telefono = p_telefono,
      descripcion = nullif(trim(p_descripcion), ''),
      disponibilidad = p_disponibilidad
  where id = v_id;
  return true;
end;
$$;

-- Habilita ambas RPCs al público sin exponer el código de edición
revoke execute on function public.obtener_donacion, public.editar_donacion from public;
grant execute on function public.obtener_donacion, public.editar_donacion to anon, authenticated;
