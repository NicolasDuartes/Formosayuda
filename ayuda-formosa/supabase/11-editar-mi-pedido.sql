-- Esquema de Ayuda Formosa, parte 11.
-- Quien hizo un pedido puede modificarlo con su número y teléfono mientras esté pendiente o en revisión.
-- Las necesidades ya asignadas se conservan para no borrar asignaciones.

-- Devuelve los datos editables del pedido validando número y teléfono
create function public.obtener_pedido(p_numero text, p_telefono text)
returns table (
  nombre text, barrio text, personas int, categorias text[],
  urgencia text, descripcion text, referencia text
)
language sql stable security definer set search_path = '' as $$
  select p.nombre, p.barrio, p.personas,
         coalesce(array_agg(distinct n.categoria) filter (where n.categoria is not null), '{}'::text[]) as categorias,
         coalesce((select x.prioridad from public.necesidades x where x.pedido_id = p.id
                   order by case x.prioridad when 'urgente' then 1 when 'alta' then 2
                            when 'media' then 3 else 4 end limit 1), 'media') as urgencia,
         p.descripcion, p.referencia
  from public.pedidos p
  left join public.necesidades n on n.pedido_id = p.id
  where p.numero = upper(trim(p_numero))
    and p.telefono = regexp_replace(p_telefono, '\D', '', 'g')
    and p.estado in ('pendiente', 'en-revision')
  group by p.id;
$$;

-- Actualiza pedido y necesidades sin borrar las filas ya asignadas
create function public.editar_pedido(
  p_numero text, p_telefono text, p_nombre text, p_barrio text,
  p_personas int, p_categorias text[], p_urgencia text,
  p_descripcion text, p_referencia text
) returns boolean
language plpgsql security definer set search_path = '' as $$
declare v_id bigint; v_localidad text;
begin
  if coalesce(cardinality(p_categorias), 0) not between 1 and 10 then
    raise exception 'Elegí al menos una necesidad';
  end if;

  select id, localidad into v_id, v_localidad from public.pedidos
  where numero = upper(trim(p_numero))
    and telefono = regexp_replace(p_telefono, '\D', '', 'g')
    and estado in ('pendiente', 'en-revision');
  if v_id is null then return false; end if;

  update public.pedidos
  set nombre = p_nombre,
      barrio = nullif(trim(p_barrio), ''),
      personas = p_personas,
      descripcion = nullif(trim(p_descripcion), ''),
      referencia = nullif(trim(p_referencia), '')
  where id = v_id;

  delete from public.necesidades n
  where n.pedido_id = v_id
    and not exists (select 1 from public.asignaciones a where a.necesidad_id = n.id)
    and not (n.categoria = any(p_categorias));

  insert into public.necesidades (pedido_id, categoria, localidad, barrio, prioridad)
  select v_id, c, v_localidad, nullif(trim(p_barrio), ''), lower(p_urgencia)
  from unnest(p_categorias) as c
  where not exists (select 1 from public.necesidades n where n.pedido_id = v_id and n.categoria = c);

  update public.necesidades
  set barrio = nullif(trim(p_barrio), ''),
      prioridad = lower(p_urgencia)
  where pedido_id = v_id and estado in ('pendiente', 'en-revision');

  return true;
end;
$$;

-- Habilita ambas RPCs al público validando número y teléfono
revoke execute on function public.obtener_pedido, public.editar_pedido from public;
grant execute on function public.obtener_pedido, public.editar_pedido to anon, authenticated;
