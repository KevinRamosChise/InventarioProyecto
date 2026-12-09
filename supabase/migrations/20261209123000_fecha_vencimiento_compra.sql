-- Fecha de vencimiento opcional para compras (lote)
alter table public.compras
  add column if not exists fecha_vencimiento date;

comment on column public.compras.fecha_vencimiento is 'Fecha de vencimiento opcional del lote de esta compra';
