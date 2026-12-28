-- Esquema de Ayuda Formosa, parte 15.
-- Quien pide ayuda elige si su teléfono se muestra en Necesidades. Por defecto, no se muestra.

alter table public.pedidos add column mostrar_telefono boolean not null default false;
alter table public.necesidades add column telefono_publico text;
grant select (telefono_publico) on public.necesidades to anon;

-- El teléfono se copia solo si la persona lo eligió y la necesidad sigue sin resolver.
-- Al asignarla, ocultarla o darla por entregada, se borra de la lista pública.
create function privado.publicar_telefono() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  new.telefono_publico := (
    select telefono from public.pedidos
    where id = new.pedido_id and mostrar_telefono
      and new.publicada and new.estado in ('pendiente', 'en-revision'));
  return new;
end;
$$;
create trigger publicar_telefono before insert or update on public.necesidades
  for each row execute function privado.publicar_telefono();

drop function public.crear_pedido(text, text, text, text, text[], int, text, text, text);
create function public.crear_pedido(
  p_nombre text, p_telefono text, p_localidad text, p_barrio text, p_categorias text[],
  p_personas int, p_urgencia text, p_descripcion text, p_referencia text,
  p_mostrar_telefono boolean default false
) returns text
language plpgsql security definer set search_path = '' as $$
declare
  v_id bigint;
  v_numero text;
begin
  if coalesce(cardinality(p_categorias), 0) not between 1 and 10 then
    raise exception 'Elegí al menos una necesidad';
  end if;

  insert into public.pedidos (nombre, telefono, localidad, barrio, personas, descripcion, referencia, mostrar_telefono)
  values (p_nombre, regexp_replace(p_telefono, '\D', '', 'g'), p_localidad, p_barrio,
          p_personas, p_descripcion, p_referencia, coalesce(p_mostrar_telefono, false))
  returning id, numero into v_id, v_numero;

  insert into public.necesidades (pedido_id, categoria, localidad, barrio, prioridad)
  select distinct v_id, c, p_localidad, p_barrio, lower(p_urgencia)
  from unnest(p_categorias) as c;

  return v_numero;
end;
$$;

drop function public.obtener_pedido(text, text);
create function public.obtener_pedido(p_numero text, p_telefono text)
returns table (
  nombre text, barrio text, personas int, categorias text[],
  urgencia text, descripcion text, referencia text, mostrar_telefono boolean
)
language sql stable security definer set search_path = '' as $$
  select p.nombre, p.barrio, p.personas,
         coalesce(array_agg(distinct n.categoria) filter (where n.categoria is not null), '{}'::text[]),
         coalesce((select x.prioridad from public.necesidades x where x.pedido_id = p.id
                   order by case x.prioridad when 'urgente' then 1 when 'alta' then 2
                            when 'media' then 3 else 4 end limit 1), 'media'),
         p.descripcion, p.referencia, p.mostrar_telefono
  from public.pedidos p
  left join public.necesidades n on n.pedido_id = p.id
  where p.numero = upper(trim(p_numero))
    and p.telefono = regexp_replace(p_telefono, '\D', '', 'g')
    and p.estado in ('pendiente', 'en-revision')
  group by p.id;
$$;

drop function public.editar_pedido(text, text, text, text, int, text[], text, text, text);
create function public.editar_pedido(
  p_numero text, p_telefono text, p_nombre text, p_barrio text,
  p_personas int, p_categorias text[], p_urgencia text,
  p_descripcion text, p_referencia text, p_mostrar_telefono boolean default null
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
      referencia = nullif(trim(p_referencia), ''),
      mostrar_telefono = coalesce(p_mostrar_telefono, mostrar_telefono)
  where id = v_id;

  delete from public.necesidades n
  where n.pedido_id = v_id
    and not exists (select 1 from public.asignaciones a where a.necesidad_id = n.id)
    and not (n.categoria = any(p_categorias));

  insert into public.necesidades (pedido_id, categoria, localidad, barrio, prioridad)
  select v_id, c, v_localidad, nullif(trim(p_barrio), ''), lower(p_urgencia)
  from unnest(p_categorias) as c
  where not exists (select 1 from public.necesidades n where n.pedido_id = v_id and n.categoria = c);

  -- Este cambio también actualiza el teléfono público, por el trigger
  update public.necesidades
  set barrio = nullif(trim(p_barrio), ''),
      prioridad = lower(p_urgencia)
  where pedido_id = v_id and estado in ('pendiente', 'en-revision');

  return true;
end;
$$;

revoke execute on function public.crear_pedido, public.obtener_pedido, public.editar_pedido from public;
grant execute on function public.crear_pedido, public.obtener_pedido, public.editar_pedido to anon, authenticated;
