-- Esquema de Ayuda Formosa, parte 8.
-- Una persona puede ofrecer más de un medio de traslado en el mismo campo medio_traslado.

-- El constraint original valida char_length sobre text y debe soltarse antes de cambiar el tipo
alter table public.contactos
  drop constraint if exists contactos_medio_traslado_check;

-- Conserva el nombre singular del campo y convierte los valores existentes en un arreglo
alter table public.contactos
  alter column medio_traslado type text[]
    using case when medio_traslado is null then null else array[medio_traslado] end;

-- Valida la cantidad y el tamaño total del arreglo de medios
alter table public.contactos
  add constraint contactos_medio_traslado_check
    check (cardinality(medio_traslado) between 1 and 10 and char_length(medio_traslado::text) <= 400);
