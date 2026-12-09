-- Categorías de productos, separadas por inventario
create table if not exists public.categorias (
  id uuid primary key default gen_random_uuid(),
  inventario text not null,
  nombre text not null,
  creado_en timestamptz not null default now(),
  constraint categorias_inventario_check
    check (inventario in ('abarrotes', 'descartables')),
  constraint categorias_nombre_check
    check (char_length(btrim(nombre)) between 1 and 60)
);

comment on table public.categorias is 'Categorías de productos por inventario (Abarrotes/Varios y Descartables)';

create unique index if not exists categorias_inventario_nombre_uidx
  on public.categorias (inventario, lower(btrim(nombre)));

alter table public.productos
  add column if not exists categoria_id uuid;

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'productos_categoria_fk') then
    alter table public.productos
      add constraint productos_categoria_fk
      foreign key (categoria_id) references public.categorias (id)
      on delete set null;
  end if;
end $$;

create index if not exists productos_categoria_idx
  on public.productos (categoria_id);

alter table public.categorias enable row level security;

drop policy if exists "categorias_authenticated_todo" on public.categorias;
create policy "categorias_authenticated_todo"
  on public.categorias
  for all
  to authenticated
  using (true)
  with check (true);

revoke all on table public.categorias from anon;
grant select, insert, update, delete on table public.categorias to authenticated;
