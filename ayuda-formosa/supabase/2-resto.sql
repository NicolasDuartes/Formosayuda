-- Esquema de Ayuda Formosa, parte 2. Ya está aplicado en el proyecto ayuda-formosa.

-- Donaciones ofrecidas por la comunidad
create table public.donaciones (
  id bigint generated always as identity primary key,
  nombre text not null check (char_length(nombre) between 2 and 120),
  telefono text not null check (telefono ~ '^[0-9+ ()-]{6,25}$'),
  localidad text not null check (char_length(localidad) between 2 and 80),
  zona text not null check (char_length(zona) <= 120),
  tipos text[] not null
    check (cardinality(tipos) between 1 and 10 and char_length(tipos::text) <= 400),
  cantidad int not null check (cantidad between 1 and 1000000),
  unidad text not null check (char_length(unidad) <= 40),
  descripcion text check (char_length(descripcion) <= 1500),
  disponibilidad text not null check (char_length(disponibilidad) <= 200),
  estado text not null default 'pendiente' check (estado in ('pendiente','disponible','asignada')),
  creado_el timestamptz not null default now()
);

-- Relación entre una necesidad, la donación y el contacto que la entrega
create table public.asignaciones (
  id bigint generated always as identity primary key,
  necesidad_id bigint not null references public.necesidades(id) on delete cascade,
  donacion_id bigint not null references public.donaciones(id),
  contacto_id bigint not null references public.contactos(id),
  creado_el timestamptz not null default now()
);
-- Índices para las consultas y relaciones de asignaciones
create index asignaciones_necesidad_id on public.asignaciones (necesidad_id);
create index asignaciones_donacion_id on public.asignaciones (donacion_id);
create index asignaciones_contacto_id on public.asignaciones (contacto_id);

-- Activa RLS en donaciones y asignaciones
alter table public.donaciones enable row level security;
alter table public.asignaciones enable row level security;
revoke all on public.donaciones, public.asignaciones from anon, authenticated;

grant insert (nombre, telefono, localidad, zona, tipos, cantidad, unidad, descripcion, disponibilidad)
  on public.donaciones to anon;
create policy "donar" on public.donaciones for insert to anon with check (estado = 'pendiente');

grant select, insert, update, delete on public.donaciones, public.asignaciones to authenticated;
create policy "coordina" on public.donaciones for all to authenticated
  using ((select public.es_coordinador())) with check ((select public.es_coordinador()));
create policy "coordina" on public.asignaciones for all to authenticated
  using ((select public.es_coordinador())) with check ((select public.es_coordinador()));

-- Marca donación y necesidad como asignadas y registra la entrega; solo coordinadores
create function public.asignar(p_necesidad bigint, p_donacion bigint, p_contacto bigint)
returns void language plpgsql set search_path = '' as $$
declare v_pedido bigint;
begin
  update public.donaciones set estado = 'asignada' where id = p_donacion and estado = 'disponible';
  if not found then raise exception 'La donación ya no está disponible'; end if;
  update public.necesidades set estado = 'asignado' where id = p_necesidad returning pedido_id into v_pedido;
  if v_pedido is null then raise exception 'La solicitud ya no existe'; end if;
  update public.pedidos set estado = 'asignado' where id = v_pedido;
  insert into public.asignaciones (necesidad_id, donacion_id, contacto_id)
  values (p_necesidad, p_donacion, p_contacto);
end $$;
revoke execute on function public.asignar from public, anon;
grant execute on function public.asignar to authenticated;
