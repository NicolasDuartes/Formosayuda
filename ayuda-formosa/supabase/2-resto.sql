create table public.donaciones (
  id bigint generated always as identity primary key,
  nombre text not null, telefono text not null, localidad text not null, zona text not null,
  tipos text[] not null, cantidad int not null check (cantidad > 0), unidad text not null,
  descripcion text, disponibilidad text not null,
  estado text not null default 'pendiente' check (estado in ('pendiente','disponible','asignada')),
  creado_el timestamptz not null default now()
);
create table public.asignaciones (
  id bigint generated always as identity primary key,
  necesidad_id bigint not null references public.necesidades(id) on delete cascade,
  donacion_id bigint not null references public.donaciones(id),
  contacto_id bigint not null references public.contactos(id),
  creado_el timestamptz not null default now()
);
alter table public.donaciones enable row level security;
alter table public.asignaciones enable row level security;
revoke all on public.donaciones, public.asignaciones from anon, authenticated;
grant insert (nombre,telefono,localidad,zona,tipos,cantidad,unidad,descripcion,disponibilidad)
  on public.donaciones to anon;
create policy "donar" on public.donaciones for insert to anon with check (estado = 'pendiente');
grant select, insert, update, delete on public.donaciones, public.asignaciones to authenticated;
create policy "coordina" on public.donaciones for all to authenticated
  using (public.es_coordinador()) with check (public.es_coordinador());
create policy "coordina" on public.asignaciones for all to authenticated
  using (public.es_coordinador()) with check (public.es_coordinador());

create function public.asignar(p_necesidad bigint, p_donacion bigint, p_contacto bigint)
returns void language plpgsql set search_path = '' as $$
declare v_pedido bigint;
begin
  update public.donaciones set estado = 'asignada' where id = p_donacion and estado = 'disponible';
  if not found then raise exception 'La donación ya no está disponible'; end if;
  update public.necesidades set estado = 'asignado' where id = p_necesidad returning pedido_id into v_pedido;
  update public.pedidos set estado = 'asignado' where id = v_pedido;
  insert into public.asignaciones (necesidad_id, donacion_id, contacto_id)
  values (p_necesidad, p_donacion, p_contacto);
end $$;
revoke execute on function public.asignar from public;
grant execute on function public.asignar to authenticated;

-- Centros de ejemplo (después editalos en Table Editor)
insert into public.centros (nombre, tipo, localidad, direccion, horario, recibe) values
('Centro Ejemplo Norte','Centro de evacuación','Formosa','Pasaje de Ejemplo 120','Las 24 h','Familias evacuadas');
