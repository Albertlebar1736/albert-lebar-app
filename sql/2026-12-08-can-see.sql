-- "Can see" enforced on the server (Albert, Dec 8).
-- Before: every active team member could read every table; "Can see" only hid tabs in the menu.
-- After: each table can be read (and changed, by Edit/Admin) only by people who can see its area.
--   Owner and Admins: everything.  Nothing ticked: Dashboard and To Do List only.
--   Inventory  -> items, item_pieces, item_codes, materials, stock_moves, suppliers, rfid_tags
--   Catalogue  -> items (to show the catalogue), customer_catalogues
--   Customers  -> customers, orders, customer_catalogues
--   RFID scan  -> rfid_tags, rfid_reads, rfid_sessions
--   Team       -> staff (everyone can still read their own row, and names through staff_directory())
--   Changes    -> app_changes (Admins only, as the Changes tab)
--   To Do List -> todos (everyone, unchanged)

create or replace function public.sees(area text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.staff s
    where s.email = lower(coalesce(auth.jwt()->>'email', '')) and (s.active or s.is_owner)
      and (s.is_owner or s.permission = 'Admin' or area = any(coalesce(s.can_see, '{}'::text[]))));
$$;
revoke all on function public.sees(text) from public, anon;
grant execute on function public.sees(text) to authenticated;

-- names for the To Do List and the Team page badges (no phone, notes or other private fields)
create or replace function public.staff_directory()
returns table(email text, name text, active boolean, is_owner boolean, last_seen_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select s.email, s.name, s.active, s.is_owner, s.last_seen_at from public.staff s
  where public.is_staff() order by s.is_owner desc, s.name;
$$;
revoke all on function public.staff_directory() from public, anon;
grant execute on function public.staff_directory() to authenticated;

do $$
declare
  t text; rd text; wr text;
  m jsonb := jsonb_build_object(
    'items',               '(select public.sees(''Inventory'')) or (select public.sees(''Catalogue''))',
    'item_pieces',         '(select public.sees(''Inventory''))',
    'item_codes',          '(select public.sees(''Inventory''))',
    'materials',           '(select public.sees(''Inventory''))',
    'stock_moves',         '(select public.sees(''Inventory''))',
    'suppliers',           '(select public.sees(''Inventory''))',
    'rfid_tags',           '(select public.sees(''Inventory'')) or (select public.sees(''RFID scan''))',
    'rfid_reads',          '(select public.sees(''RFID scan''))',
    'rfid_sessions',       '(select public.sees(''RFID scan''))',
    'customers',           '(select public.sees(''Customers''))',
    'orders',              '(select public.sees(''Customers''))',
    'customer_catalogues', '(select public.sees(''Customers'')) or (select public.sees(''Catalogue''))');
begin
  for t, rd in select key, value #>> '{}' from jsonb_each(m) loop
    wr := '(select public.can_write()) and (' || rd || ')';
    execute format('drop policy if exists "staff read" on public.%I', t);
    execute format('create policy "staff read" on public.%I for select to authenticated using (%s)', t, rd);
    execute format('drop policy if exists "staff update" on public.%I', t);
    execute format('create policy "staff update" on public.%I for update to authenticated using (%s) with check (%s)', t, wr, wr);
    execute format('drop policy if exists "staff insert" on public.%I', t);
    execute format('create policy "staff insert" on public.%I for insert to authenticated with check (%s)', t, wr);
    if exists (select 1 from pg_policies where schemaname = 'public' and tablename = t and policyname = 'staff delete') then
      execute format('drop policy "staff delete" on public.%I', t);
      execute format('create policy "staff delete" on public.%I for delete to authenticated using (%s)', t, wr);
    end if;
  end loop;
end $$;

-- Team: your own row always; the whole team only with "Team" ticked (or Admin)
drop policy if exists "staff read" on public.staff;
create policy "staff read" on public.staff for select to authenticated
  using (email = lower(coalesce(auth.jwt()->>'email', '')) or (select public.sees('Team')));

-- Changes: Admins only, same as the Changes tab
drop policy if exists "staff read" on public.app_changes;
create policy "staff read" on public.app_changes for select to authenticated using ((select public.is_owner()));
