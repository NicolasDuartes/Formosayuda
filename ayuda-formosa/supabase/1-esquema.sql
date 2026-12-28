-- Esquema de Ayuda Formosa, parte 1. Ya está aplicado en el proyecto ayuda-formosa.

-- Centros de ayuda visibles para el público
create table public.centros (
  id bigint generated always as identity primary key,
  nombre text not null check (char_length(nombre) <= 120),
  tipo text not null check (char_length(tipo) <= 80),
  localidad text not null check (char_length(localidad) <= 80),
  direccion text not null check (char_length(direccion) <= 200),
  horario text check (char_length(horario) <= 120),
  recibe text check (char_length(recibe) <= 300),
  actualizado_el date not null default current_date,
  visible boolean not null default true
);

-- Voluntarios y recursos ofrecidos por la comunidad
create table public.contactos (
  id bigint generated always as identity primary key,
  nombre text not null check (char_length(nombre) between 2 and 120),
  whatsapp text not null check (whatsapp ~ '^[0-9+ ()-]{6,25}$'),
  categorias text[] not null
    check (cardinality(categorias) between 1 and 10 and char_length(categorias::text) <= 400),
  modalidad text not null check (modalidad in ('a-domicilio','en-un-lugar-fijo','ambas')),
  -- Lista, porque una persona puede cubrir varias localidades
  localidades text[] not null
    check (cardinality(localidades) between 1 and 20 and char_length(localidades::text) <= 800),
  nombre_lugar text check (char_length(nombre_lugar) <= 120),
  direccion_lugar text check (char_length(direccion_lugar) <= 200),
  -- Medio de traslado original, conservado para compatibilidad con migración 8
  medio_traslado text check (char_length(medio_traslado) <= 60),
  -- Matrícula profesional opcional del voluntario
  matricula text check (char_length(matricula) <= 60),
  disponibilidad text not null check (char_length(disponibilidad) <= 200),
  estado text not null default 'pendiente'
    check (estado in ('pendiente','publicado','dado-de-baja')),
  confirmado_el timestamptz,
  creado_el timestamptz not null default now()
);

-- Privada: datos personales
create table public.pedidos (
  id bigint generated always as identity primary key,
  numero text generated always as
    ('AF-' || case when id < 10000 then lpad(id::text, 4, '0') else id::text end) stored unique,
  nombre text not null check (char_length(nombre) between 2 and 120),
  telefono text not null check (telefono ~ '^[0-9]{6,20}$'),
  localidad text not null check (char_length(localidad) between 2 and 80),
  barrio text check (char_length(barrio) <= 120),
  personas int not null check (personas between 1 and 1000),
  descripcion text check (char_length(descripcion) <= 1500),
  referencia text check (char_length(referencia) <= 300),
  estado text not null default 'pendiente'
    check (estado in ('pendiente','en-revision','asignado','en-camino','entregado','cancelado','duplicado')),
  creado_el timestamptz not null default now()
);

-- Pública (cuando un coordinador publica): una fila por categoría pedida
create table public.necesidades (
  id bigint generated always as identity primary key,
  pedido_id bigint not null references public.pedidos(id) on delete cascade,
  categoria text not null check (char_length(categoria) between 2 and 60),
  localidad text not null check (char_length(localidad) <= 80),
  barrio text check (char_length(barrio) <= 120),
  prioridad text not null check (prioridad in ('urgente','alta','media','baja')),
  resumen text check (char_length(resumen) <= 300),
  estado text not null default 'pendiente'
    check (estado in ('pendiente','en-revision','asignado','en-camino','entregado','cancelado','duplicado')),
  publicada boolean not null default false,
  creado_el timestamptz not null default now()
);
-- Índice para buscar las necesidades de un pedido
create index necesidades_pedido_id on public.necesidades (pedido_id);

-- Usuarios de Auth autorizados a coordinar
create table public.coordinadores (
  user_id uuid primary key references auth.users(id) on delete cascade
);

-- Indica si el usuario autenticado pertenece a coordinadores
create function public.es_coordinador() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.coordinadores where user_id = (select auth.uid()));
$$;
revoke execute on function public.es_coordinador() from public, anon;
grant execute on function public.es_coordinador() to authenticated;

-- Activa RLS en todas las tablas del esquema
alter table public.centros enable row level security;
alter table public.contactos enable row level security;
alter table public.pedidos enable row level security;
alter table public.necesidades enable row level security;
alter table public.coordinadores enable row level security;

revoke all on public.centros, public.contactos, public.pedidos,
  public.necesidades, public.coordinadores from anon, authenticated;

-- Público
grant select on public.centros to anon;
-- Lectura pública limitada a centros visibles
create policy "ver centros" on public.centros for select to anon using (visible);

-- Columnas públicas de contactos; codigo_borrado y matricula quedan fuera
grant select (id, nombre, whatsapp, categorias, modalidad, localidades, nombre_lugar,
  direccion_lugar, medio_traslado, confirmado_el, estado) on public.contactos to anon;
create policy "ver publicados" on public.contactos for select to anon
  using (estado = 'publicado');

grant insert (nombre, whatsapp, categorias, modalidad, localidades, nombre_lugar,
  direccion_lugar, medio_traslado, matricula, disponibilidad) on public.contactos to anon;
create policy "sumar contacto" on public.contactos for insert to anon
  with check (estado = 'pendiente');

grant select (id, categoria, localidad, barrio, prioridad, resumen, estado, publicada, creado_el)
  on public.necesidades to anon;
create policy "ver publicadas" on public.necesidades for select to anon using (publicada);

-- Coordinadores
grant select, insert, update, delete on public.centros, public.contactos,
  public.pedidos, public.necesidades to authenticated;
create policy "coordina" on public.centros for all to authenticated
  using ((select public.es_coordinador())) with check ((select public.es_coordinador()));
create policy "coordina" on public.contactos for all to authenticated
  using ((select public.es_coordinador())) with check ((select public.es_coordinador()));
create policy "coordina" on public.pedidos for all to authenticated
  using ((select public.es_coordinador())) with check ((select public.es_coordinador()));
create policy "coordina" on public.necesidades for all to authenticated
  using ((select public.es_coordinador())) with check ((select public.es_coordinador()));

-- El público no lee ni escribe pedidos directo: usa estas dos funciones
-- Crea pedido privado y una fila por categoría en necesidades; devuelve el número
create function public.crear_pedido(
  p_nombre text, p_telefono text, p_localidad text, p_barrio text,
  p_categorias text[], p_personas int, p_urgencia text,
  p_descripcion text, p_referencia text
) returns text
language plpgsql security definer set search_path = '' as $$
declare
  v_id bigint;
  v_numero text;
begin
  if coalesce(cardinality(p_categorias), 0) not between 1 and 10 then
    raise exception 'Elegí al menos una necesidad';
  end if;

  insert into public.pedidos (nombre, telefono, localidad, barrio, personas, descripcion, referencia)
  values (p_nombre, regexp_replace(p_telefono, '\D', '', 'g'), p_localidad, p_barrio,
          p_personas, p_descripcion, p_referencia)
  returning id, numero into v_id, v_numero;

  insert into public.necesidades (pedido_id, categoria, localidad, barrio, prioridad)
  select distinct v_id, c, p_localidad, p_barrio, lower(p_urgencia)
  from unnest(p_categorias) as c;

  return v_numero;
end;
$$;

-- Consulta el estado de un pedido validando número y teléfono
create function public.consultar_pedido(p_numero text, p_telefono text) returns text
language sql stable security definer set search_path = '' as $$
  select estado from public.pedidos
  where numero = upper(trim(p_numero))
    and telefono = regexp_replace(p_telefono, '\D', '', 'g');
$$;

revoke execute on function public.crear_pedido, public.consultar_pedido from public;
grant execute on function public.crear_pedido, public.consultar_pedido to anon, authenticated;
