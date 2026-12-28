-- Esquema de Ayuda Formosa, parte 12.
-- Cualquiera puede agregar un centro desde la web, sin cuenta. Se publica en el momento.
-- Solo la coordinación puede ocultarlo, mostrarlo o cambiarlo (política "coordina", parte 1).

-- "visible" queda afuera a propósito: el visitante no puede elegirlo
grant insert (nombre, tipo, localidad, direccion, horario, recibe) on public.centros to anon;

create policy "agregar centros" on public.centros
  for insert to anon with check (visible);

-- Mismo límite que los contactos: 5 cada 10 minutos por conexión
create trigger limitar before insert on public.centros
  for each row execute function privado.limitar_envios('5');
