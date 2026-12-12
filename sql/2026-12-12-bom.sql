-- BOM tab (Albert, Dec 12): bill of materials for each design (Inventory item).
-- Additive only: two new tables, their indexes and policies. No existing table, row, function or policy changes.
-- The BOM never writes to items (cost, price or any other column).
-- Template BOMs and their figures are added in the database, not in this public file.

create table if not exists public.boms (
  id bigint generated always as identity primary key,
  item_id bigint null references public.items(id),
  name text not null,
  version text not null default '1.0',
  status text not null default 'Draft' check (status in ('Draft','Approved','Archived')),
  is_template boolean not null default false,
  ring_size text null,
  sale_price_ex_vat numeric null check (sale_price_ex_vat is null or sale_price_ex_vat >= 0),
  vat_rate numeric not null default 18 check (vat_rate >= 0 and vat_rate <= 100),
  notes text null,
  prepared_by text default lower(auth.jwt()->>'email'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz null,
  check (is_template or item_id is not null)
);
create unique index if not exists boms_item_version_uq on public.boms (item_id, version) where deleted_at is null;
create unique index if not exists boms_one_approved_uq on public.boms (item_id) where status = 'Approved' and deleted_at is null;
create index if not exists boms_item_idx on public.boms (item_id);

create table if not exists public.bom_lines (
  id bigint generated always as identity primary key,
  bom_id bigint not null references public.boms(id) on delete cascade,
  section text not null check (section in ('Body','Settings','Stones','Finishing & packaging','Other')),
  part_no text null,
  description text not null,
  type text not null check (type in ('Raw material','Purchased part','Stone','Labor','Service','Packaging')),
  qty numeric not null default 1 check (qty >= 0),
  unit text not null default 'pc' check (unit in ('pc','g','ct')),
  unit_cost numeric not null default 0 check (unit_cost >= 0),
  use_live_gold boolean not null default false,
  karat text null check (karat in ('9K','14K','18K','22K')),
  material_id bigint null references public.materials(id),
  supplier_id bigint null references public.suppliers(id),
  sort_order int not null default 0,
  note text null,
  check (not use_live_gold or (karat is not null and unit = 'g'))
);
create index if not exists bom_lines_bom_idx on public.bom_lines (bom_id, sort_order);
create index if not exists bom_lines_material_idx on public.bom_lines (material_id);
create index if not exists bom_lines_supplier_idx on public.bom_lines (supplier_id);

create or replace function public.bom_touch() returns trigger
language plpgsql set search_path = '' as $$ begin new.updated_at := now(); return new; end $$;
drop trigger if exists boms_touch on public.boms;
create trigger boms_touch before update on public.boms for each row execute function public.bom_touch();

-- Security, same pattern as 2026-12-08-can-see.sql: read needs "BOM" and "Inventory" ticked in Can see
-- (owner and Admins always); add, change and delete also need Edit or Admin. Customers and signed-out visitors get nothing.
alter table public.boms enable row level security;
alter table public.bom_lines enable row level security;
revoke all on public.boms, public.bom_lines from anon;
grant select, insert, update, delete on public.boms, public.bom_lines to authenticated;

do $$
declare t text;
  rd text := '(select public.sees(''BOM'')) and (select public.sees(''Inventory''))';
  wr text := '(select public.can_write()) and (select public.sees(''BOM'')) and (select public.sees(''Inventory''))';
begin
  foreach t in array array['boms','bom_lines'] loop
    execute format('drop policy if exists "staff read" on public.%I', t);
    execute format('create policy "staff read" on public.%I for select to authenticated using (%s)', t, rd);
    execute format('drop policy if exists "staff insert" on public.%I', t);
    execute format('create policy "staff insert" on public.%I for insert to authenticated with check (%s)', t, wr);
    execute format('drop policy if exists "staff update" on public.%I', t);
    execute format('create policy "staff update" on public.%I for update to authenticated using (%s) with check (%s)', t, wr, wr);
    execute format('drop policy if exists "staff delete" on public.%I', t);
    execute format('create policy "staff delete" on public.%I for delete to authenticated using (%s)', t, wr);
  end loop;
end $$;
