-- Fecha de vencimiento opcional para productos
alter table public.productos
  add column if not exists fecha_vencimiento date;

comment on column public.productos.fecha_vencimiento is 'Fecha de vencimiento opcional del producto';
