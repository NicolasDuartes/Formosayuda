-- Esquema de Ayuda Formosa, parte 3. Ya está aplicado en el proyecto ayuda-formosa.
-- La web trabaja solo con Formosa capital. Los contactos guardan los barrios que cubren.
-- "toda-la-ciudad" aparece en cualquier filtro.

alter table public.contactos
  add column barrios text[] not null default '{toda-la-ciudad}'
  check (cardinality(barrios) between 1 and 150 and char_length(barrios::text) <= 4000);

grant select (barrios), insert (barrios) on public.contactos to anon;
