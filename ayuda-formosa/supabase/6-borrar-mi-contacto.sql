-- Esquema de Ayuda Formosa, parte 6. Ya está aplicado en el proyecto ayuda-formosa.
-- Quien publica un contacto recibe un código secreto para borrarlo, sin necesidad de una cuenta.
-- El código se puede enviar al crear el contacto, pero nadie lo puede leer desde la web.

-- Código secreto privado para borrar o editar la propia tarjeta
alter table public.contactos add column codigo_borrado uuid unique;
grant insert (codigo_borrado) on public.contactos to anon;

-- Borra la tarjeta por código, o la da de baja si ya hubo una entrega
create function public.borrar_contacto(p_codigo uuid) returns boolean
language plpgsql security definer set search_path = '' as $$
declare v_id bigint;
begin
  select id into v_id from public.contactos where codigo_borrado = p_codigo;
  if v_id is null then return false; end if;

  -- Si ya participó de una entrega se conserva el registro, pero deja de mostrarse
  if exists (select 1 from public.asignaciones where contacto_id = v_id) then
    update public.contactos set estado = 'dado-de-baja', codigo_borrado = null where id = v_id;
  else
    delete from public.contactos where id = v_id;
  end if;
  return true;
end;
$$;
revoke execute on function public.borrar_contacto from public;
grant execute on function public.borrar_contacto to anon, authenticated;
