-- Esquema de Ayuda Formosa, parte 4. Ya está aplicado en el proyecto ayuda-formosa.
-- Las necesidades y los contactos se publican solos al enviarse.
-- De un pedido se ven solo la categoría, el barrio y la prioridad: nombre, teléfono,
-- descripción y ubicación siguen en "pedidos", que el público no puede leer.
-- Un contacto con "confirmado_el" vacío se muestra como "Sin verificar".

alter table public.necesidades alter column publicada set default true;
alter table public.contactos alter column estado set default 'publicado';

drop policy "sumar contacto" on public.contactos;
create policy "sumar contacto" on public.contactos for insert to anon
  with check (estado = 'publicado' and confirmado_el is null);
