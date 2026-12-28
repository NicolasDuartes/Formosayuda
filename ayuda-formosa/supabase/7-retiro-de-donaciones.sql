-- Esquema de Ayuda Formosa, parte 7.
-- Quien dona elige si lleva la donación o si hay que retirarla.
-- El barrio y la dirección se piden solo para retirarla, y solo los ve la coordinación.

-- Hace opcional la zona y agrega modalidad de entrega y datos de retiro
alter table public.donaciones
  alter column zona drop not null,
  add column entrega text not null default 'la-llevo' check (entrega in ('la-llevo', 'retiro-a-domicilio')),
  add column direccion_retiro text check (char_length(direccion_retiro) between 3 and 200),
  add column detalle_retiro text check (char_length(detalle_retiro) <= 1000),
  add constraint retiro_con_direccion
    check (entrega = 'la-llevo' or (zona is not null and direccion_retiro is not null));

-- Permite al público enviar la modalidad y los datos de retiro
grant insert (entrega, direccion_retiro, detalle_retiro) on public.donaciones to anon;
