-- Esquema de Ayuda Formosa, parte 8.
-- Una persona puede ofrecer más de un medio de traslado.

alter table public.contactos
  add column medios_traslado text[]
    check (cardinality(medios_traslado) between 1 and 10 and char_length(medios_traslado::text) <= 400);

update public.contactos
  set medios_traslado = array[medio_traslado]
  where medio_traslado is not null and medios_traslado is null;

grant select (medios_traslado), insert (medios_traslado) on public.contactos to anon;
