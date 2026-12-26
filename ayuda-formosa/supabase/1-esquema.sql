-- Pegar completo en Supabase > SQL Editor (una sola vez)

create table public.centros (
  id bigint generated always as identity primary key,
  nombre text not null,
  tipo text not null,
  localidad text not null,
  direccion text not null,
  horario text,
  recibe text,
  actualizado_el date not null default current_date,
  visible boolean not null default true
);

create table public.contactos (
  id bigint generated always as identity primary key,
  nombre text not null,
  whatsapp text not null,
  categorias text[] not null,
  modalidad text not null,
  localidad text not null,
  nombre_lugar text,
  direccion_lugar text,
  medio_traslado text,
  matricula text,
  disponibilidad text not null,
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
  nombre text not null,
  telefono text not null,
  localidad text not null,
  barrio text,
  personas int not null check (personas > 0),
  descripcion text,
  referencia text,
  estado text not null default 'pendiente'
    check (estado in ('pendiente','en-revision','asignado','en-camino','entregado','cancelado','duplicado')),
  creado_el timestamptz not null default now()
);

-- Pública (cuando un coordinador publica): una fila por categoría pedida
create table public.necesidades (
  id bigint generated always as identity primary key,
  pedido_id bigint not null references public.pedidos(id) on delete cascade,
  categoria text not null,
  localidad text not null,
  barrio text,
  prioridad text not null check (prioridad in ('urgente','alta','media','baja')),
  resumen text,
  estado text not null default 'pendiente',
  publicada boolean not null default false,
  creado_el timestamptz not null default now()
);

create table public.coordinadores (
  user_id uuid primary key references auth.users(id) on delete cascade
);

create function public.es_coordinador() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.coordinadores where user_id = (select auth.uid()));
$$;

alter table public.centros enable row level security;
alter table public.contactos enable row level security;
alter table public.pedidos enable row level security;
alter table public.necesidades enable row level security;
alter table public.coordinadores enable row level security;

revoke all on public.centros, public.contactos, public.pedidos,
  public.necesidades, public.coordinadores from anon, authenticated;

-- Público
grant select on public.centros to anon;
create policy "ver centros" on public.centros for select to anon using (visible);

grant select (id, nombre, whatsapp, categorias, modalidad, localidad, nombre_lugar,
  direccion_lugar, medio_traslado, confirmado_el, estado) on public.contactos to anon;
create policy "ver publicados" on public.contactos for select to anon
  using (estado = 'publicado');

grant insert (nombre, whatsapp, categorias, modalidad, localidad, nombre_lugar,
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
  using (public.es_coordinador()) with check (public.es_coordinador());
create policy "coordina" on public.contactos for all to authenticated
  using (public.es_coordinador()) with check (public.es_coordinador());
create policy "coordina" on public.pedidos for all to authenticated
  using (public.es_coordinador()) with check (public.es_coordinador());
create policy "coordina" on public.necesidades for all to authenticated
  using (public.es_coordinador()) with check (public.es_coordinador());

-- El público no lee ni escribe pedidos directo: usa estas dos funciones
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
  if coalesce(cardinality(p_categorias), 0) = 0 then
    raise exception 'Elegí al menos una necesidad';
  end if;

  insert into public.pedidos (nombre, telefono, localidad, barrio, personas, descripcion, referencia)
  values (p_nombre, regexp_replace(p_telefono, '\D', '', 'g'), p_localidad, p_barrio,
          p_personas, p_descripcion, p_referencia)
  returning id, numero into v_id, v_numero;

  insert into public.necesidades (pedido_id, categoria, localidad, barrio, prioridad)
  select v_id, c, p_localidad, p_barrio, lower(p_urgencia)
  from unnest(p_categorias) as c;

  return v_numero;
end;
$$;

create function public.consultar_pedido(p_numero text, p_telefono text) returns text
language sql stable security definer set search_path = '' as $$
  select estado from public.pedidos
  where numero = upper(trim(p_numero))
    and telefono = regexp_replace(p_telefono, '\D', '', 'g');
$$;

revoke execute on function public.crear_pedido, public.consultar_pedido from public;
grant execute on function public.crear_pedido, public.consultar_pedido to anon, authenticated;
