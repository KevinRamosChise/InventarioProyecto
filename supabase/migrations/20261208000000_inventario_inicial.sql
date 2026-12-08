-- Inventario de productos y compras
-- Moneda: soles peruanos (S/)

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------
-- productos
-- ---------------------------------------------------------------
create table if not exists public.productos (
  id uuid primary key default gen_random_uuid(),
  inventario text not null,
  nombre text not null,
  detalle text,
  creado_en timestamptz not null default now(),
  constraint productos_inventario_check
    check (inventario in ('abarrotes', 'descartables')),
  constraint productos_nombre_check
    check (char_length(btrim(nombre)) between 1 and 120),
  constraint productos_inventario_nombre_unique
    unique (inventario, nombre)
);

comment on table public.productos is 'Productos de los inventarios Abarrotes/Varios y Descartables';
comment on column public.productos.inventario is 'abarrotes = Abarrotes/Varios, descartables = Descartables';

-- ---------------------------------------------------------------
-- compras (cada compra es un pack)
-- ---------------------------------------------------------------
create table if not exists public.compras (
  id uuid primary key default gen_random_uuid(),
  producto_id uuid not null,
  fecha date not null,
  unidades_por_pack integer not null,
  precio_pack numeric not null,
  venta_unidad numeric not null,
  creado_en timestamptz not null default now(),
  constraint compras_producto_fk
    foreign key (producto_id) references public.productos (id) on delete cascade,
  constraint compras_unidades_check check (unidades_por_pack > 0),
  constraint compras_precio_check check (precio_pack > 0),
  constraint compras_venta_check check (venta_unidad > 0)
);

comment on table public.compras is 'Compras de packs; el costo unitario se calcula en la app';

create index if not exists compras_producto_fecha_idx
  on public.compras (producto_id, fecha desc, creado_en desc);

-- ---------------------------------------------------------------
-- Seguridad: solo usuarios autenticados
-- ---------------------------------------------------------------
alter table public.productos enable row level security;
alter table public.compras enable row level security;

drop policy if exists "productos_authenticated_todo" on public.productos;
create policy "productos_authenticated_todo"
  on public.productos
  for all
  to authenticated
  using (true)
  with check (true);

drop policy if exists "compras_authenticated_todo" on public.compras;
create policy "compras_authenticated_todo"
  on public.compras
  for all
  to authenticated
  using (true)
  with check (true);

revoke all on table public.productos from anon;
revoke all on table public.compras from anon;

grant select, insert, update, delete on table public.productos to authenticated;
grant select, insert, update, delete on table public.compras to authenticated;
