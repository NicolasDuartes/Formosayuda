-- Esquema de Ayuda Formosa, parte 5. Ya está aplicado en el proyecto ayuda-formosa.
-- Reportes de contactos y límite de envíos por conexión.

-- ---------- Límite de envíos ----------
-- "privado" no se ve desde la web. No se guarda la IP, solo un código irreversible que se borra al día.

-- Esquema interno inaccesible desde la web
create schema privado;
revoke all on schema privado from public, anon, authenticated;

-- Clave secreta para hashear el origen sin guardar la IP
create table privado.clave (valor text not null);
insert into privado.clave values (gen_random_uuid()::text || gen_random_uuid()::text);

-- Registro de envíos por origen hasheado y tipo de tabla
create table privado.envios (
  origen text not null,
  tipo text not null,
  creado_el timestamptz not null default now()
);
-- Índices para contar envíos recientes y limpiar registros viejos
create index envios_origen on privado.envios (origen, tipo, creado_el);
create index envios_creado on privado.envios (creado_el);

-- Devuelve null si el envío no viene de la web (por ejemplo, el editor de Supabase)
create function privado.origen() returns text
language sql stable security definer set search_path = '' as $$
  select encode(sha256(convert_to(ip || c.valor, 'UTF8')), 'hex')
  from privado.clave c,
    (select nullif(trim(coalesce(h ->> 'cf-connecting-ip', split_part(h ->> 'x-forwarded-for', ',', 1))), '') as ip
     from (select nullif(current_setting('request.headers', true), '')::json as h) x) y
  where ip is not null;
$$;

-- Trigger que limita envíos por conexión en una ventana de 10 minutos
create function privado.limitar_envios() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  v_origen text := privado.origen();
  v_maximo int := tg_argv[0]::int;
begin
  if v_origen is null or public.es_coordinador() then return new; end if;

  delete from privado.envios where creado_el < now() - interval '1 day';

  if (select count(*) from privado.envios
      where origen = v_origen and tipo = tg_table_name
        and creado_el > now() - interval '10 minutes') >= v_maximo then
    raise exception 'Se enviaron muchos formularios desde esta conexión. Probá de nuevo en 10 minutos. Si hay peligro, llamá a emergencias.';
  end if;

  insert into privado.envios (origen, tipo) values (v_origen, tg_table_name);
  return new;
end;
$$;

-- Los límites son amplios porque en un centro de evacuados muchas personas comparten la conexión
create trigger limitar before insert on public.pedidos
  for each row execute function privado.limitar_envios('20');
create trigger limitar before insert on public.donaciones
  for each row execute function privado.limitar_envios('10');
create trigger limitar before insert on public.contactos
  for each row execute function privado.limitar_envios('5');


-- ---------- Reportes ----------

-- Reportes de contactos hechos por el público
create table public.reportes (
  id bigint generated always as identity primary key,
  contacto_id bigint not null references public.contactos(id) on delete cascade,
  motivo text not null
    check (motivo in ('numero-equivocado','estafa','trato-inadecuado','ya-no-ayuda','otro')),
  detalle text check (char_length(detalle) <= 500),
  origen text not null,
  creado_el timestamptz not null default now(),
  unique (contacto_id, origen)
);

alter table public.reportes enable row level security;
revoke all on public.reportes from anon, authenticated;
grant select (id, contacto_id, motivo, detalle, creado_el), delete on public.reportes to authenticated;
create policy "coordina" on public.reportes for all to authenticated
  using ((select public.es_coordinador())) with check ((select public.es_coordinador()));

-- Límite de 10 reportes cada 10 minutos por conexión
create trigger limitar before insert on public.reportes
  for each row execute function privado.limitar_envios('10');

-- Con 3 reportes de conexiones distintas, un contacto sin verificar deja de mostrarse
create function public.reportar_contacto(p_contacto bigint, p_motivo text, p_detalle text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.contactos where id = p_contacto and estado = 'publicado') then
    raise exception 'Ese contacto ya no está publicado';
  end if;

  insert into public.reportes (contacto_id, motivo, detalle, origen)
  values (p_contacto, p_motivo, nullif(trim(p_detalle), ''), coalesce(privado.origen(), 'sin-origen'))
  on conflict (contacto_id, origen) do nothing;

  update public.contactos set estado = 'dado-de-baja'
  where id = p_contacto and confirmado_el is null
    and (select count(*) from public.reportes where contacto_id = p_contacto) >= 3;
end;
$$;
revoke execute on function public.reportar_contacto from public;
grant execute on function public.reportar_contacto to anon, authenticated;
