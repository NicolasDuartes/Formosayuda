-- ==========================================================
-- AYUDA FORMOSA: tablas y permisos
--
-- centros       El público lee los visibles
-- necesidades   El público lee las visibles. Sin datos personales
-- contactos     El público lee los publicados y puede enviar el suyo
-- pedidos       El público solo puede enviar. Nadie de afuera los lee
--
-- Los coordinadores trabajan desde el editor de tablas de Supabase.
-- Los valores se guardan como en la web: "agua-potable", "el-colorado".
-- ==========================================================


-- ---------- Tablas ----------

create table public.centros (
  id bigint generated always as identity primary key,
  nombre text not null check (char_length(nombre) between 2 and 120),
  es_evacuacion boolean not null default false,
  es_donacion boolean not null default false,
  localidad text not null check (char_length(localidad) between 2 and 80),
  direccion text not null check (char_length(direccion) between 2 and 200),
  horario text not null check (char_length(horario) between 2 and 120),
  recibe text check (char_length(recibe) <= 300),
  enlace_mapa text check (enlace_mapa ~ '^https://' and char_length(enlace_mapa) <= 500),
  visible boolean not null default false,
  actualizado_en timestamptz not null default now(),
  check (es_evacuacion or es_donacion)
);

create table public.necesidades (
  id bigint generated always as identity primary key,
  categoria text not null check (char_length(categoria) between 2 and 60),
  localidad text not null check (char_length(localidad) between 2 and 80),
  barrio text check (char_length(barrio) <= 80),
  prioridad text not null default 'media'
    check (prioridad in ('urgente', 'alta', 'media', 'baja')),
  resumen text not null check (char_length(resumen) between 5 and 300),
  estado text not null default 'pendiente'
    check (estado in ('pendiente', 'en-revision', 'asignado', 'en-camino', 'entregado')),
  visible boolean not null default false,
  creado_en timestamptz not null default now()
);

create table public.contactos (
  id bigint generated always as identity primary key,
  nombre text not null check (char_length(nombre) between 2 and 120),
  whatsapp text not null check (whatsapp ~ '^[0-9+ ()-]{6,25}$'),
  categorias text[] not null
    check (cardinality(categorias) between 1 and 10),
  modalidad text not null
    check (modalidad in ('a-domicilio', 'en-un-lugar-fijo', 'ambas')),
  nombre_lugar text check (char_length(nombre_lugar) <= 120),
  direccion_lugar text check (char_length(direccion_lugar) <= 200),
  medio_traslado text check (char_length(medio_traslado) <= 60),
  localidades text[] not null
    check (cardinality(localidades) between 1 and 20),
  disponibilidad text not null check (char_length(disponibilidad) between 2 and 200),
  acepta_publicacion boolean not null check (acepta_publicacion),
  publicado boolean not null default false,
  confirmado_en timestamptz,
  notas_internas text,
  creado_en timestamptz not null default now()
);

create table public.pedidos (
  id bigint generated always as identity primary key,
  tipo text not null check (tipo in ('ayuda', 'donacion')),
  nombre text not null check (char_length(nombre) between 2 and 120),
  telefono text not null check (telefono ~ '^[0-9+ ()-]{6,25}$'),
  localidad text not null check (char_length(localidad) between 2 and 80),
  barrio text check (char_length(barrio) <= 120),
  categorias text[] not null
    check (cardinality(categorias) between 1 and 10),
  descripcion text check (char_length(descripcion) <= 1500),
  -- Solo para tipo "ayuda"
  cantidad_personas integer check (cantidad_personas between 1 and 1000),
  urgencia text check (urgencia in ('urgente', 'alta', 'media', 'baja')),
  referencia text check (char_length(referencia) <= 300),
  -- Solo para tipo "donacion"
  cantidad integer check (cantidad between 1 and 1000000),
  unidad text check (char_length(unidad) <= 40),
  disponibilidad text check (char_length(disponibilidad) <= 200),
  acepta_uso_datos boolean not null check (acepta_uso_datos),
  estado text not null default 'pendiente'
    check (estado in ('pendiente', 'en-revision', 'asignado', 'en-camino', 'entregado', 'cancelado', 'duplicado')),
  notas_internas text,
  creado_en timestamptz not null default now()
);

comment on table public.pedidos is 'PRIVADA: tiene teléfonos y ubicaciones. No dar permiso de lectura al público.';
comment on table public.necesidades is 'PÚBLICA: no cargar nombres, teléfonos ni direcciones.';


-- ---------- Límite de texto en las listas ----------

alter table public.contactos
  add constraint contactos_listas_cortas
  check (char_length(categorias::text) <= 400 and char_length(localidades::text) <= 800);

alter table public.pedidos
  add constraint pedidos_listas_cortas
  check (char_length(categorias::text) <= 400);


-- ---------- Fechas automáticas ----------

create function public.actualizar_fecha_centro()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.actualizado_en := now();
  return new;
end;
$$;

create trigger centros_actualizar_fecha
  before update on public.centros
  for each row execute function public.actualizar_fecha_centro();

create function public.registrar_confirmacion_contacto()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.publicado and not old.publicado then
    new.confirmado_en := now();
  end if;
  return new;
end;
$$;

create trigger contactos_registrar_confirmacion
  before update on public.contactos
  for each row execute function public.registrar_confirmacion_contacto();

revoke execute on function public.actualizar_fecha_centro() from public, anon, authenticated;
revoke execute on function public.registrar_confirmacion_contacto() from public, anon, authenticated;


-- ---------- Permisos ----------
-- Se quita todo y se habilita solo lo necesario.
-- "authenticated" queda sin permisos porque el sitio todavía no usa cuentas.

alter table public.centros enable row level security;
alter table public.necesidades enable row level security;
alter table public.contactos enable row level security;
alter table public.pedidos enable row level security;

revoke all on public.centros, public.necesidades, public.contactos, public.pedidos
  from anon, authenticated;

grant select on public.centros, public.necesidades to anon;

grant select (id, nombre, whatsapp, categorias, modalidad, nombre_lugar, direccion_lugar,
              medio_traslado, localidades, disponibilidad, publicado, confirmado_en)
  on public.contactos to anon;

grant insert (nombre, whatsapp, categorias, modalidad, nombre_lugar, direccion_lugar,
              medio_traslado, localidades, disponibilidad, acepta_publicacion)
  on public.contactos to anon;

grant insert (tipo, nombre, telefono, localidad, barrio, categorias, descripcion,
              cantidad_personas, urgencia, referencia, cantidad, unidad, disponibilidad,
              acepta_uso_datos)
  on public.pedidos to anon;

create policy "El público lee los centros visibles"
  on public.centros for select to anon using (visible);

create policy "El público lee las necesidades visibles"
  on public.necesidades for select to anon using (visible);

create policy "El público lee los contactos publicados"
  on public.contactos for select to anon using (publicado);

create policy "El público envía su contacto sin publicar"
  on public.contactos for insert to anon
  with check (not publicado and acepta_publicacion);

create policy "El público envía pedidos"
  on public.pedidos for insert to anon
  with check (estado = 'pendiente' and acepta_uso_datos);
