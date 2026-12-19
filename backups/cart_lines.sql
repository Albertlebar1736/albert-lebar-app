-- Dec 19 (Albert): one shared Cart for the whole team. Not applied yet; waits for DONE.
create table if not exists public.cart_lines (
  id bigserial primary key,
  line jsonb not null default '{}'::jsonb,
  created_by uuid default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.cart_lines enable row level security;
create policy cart_lines_read on public.cart_lines for select to authenticated using (sees('Customers'));
create policy cart_lines_ins on public.cart_lines for insert to authenticated with check (can_write() and sees('Customers'));
create policy cart_lines_upd on public.cart_lines for update to authenticated using (can_write() and sees('Customers')) with check (can_write() and sees('Customers'));
create policy cart_lines_del on public.cart_lines for delete to authenticated using (can_write() and sees('Customers'));

-- Catalogue requests from customers land in the Cart too (one line per piece, keeping the request's order number)
create or replace function public.al_catalogue_to_cart() returns trigger language plpgsql security definer set search_path = public as $$
declare it jsonb;
begin
  if new.source = 'catalogue' and jsonb_typeof(new.request -> 'items') = 'array' then
    for it in select * from jsonb_array_elements(new.request -> 'items') loop
      insert into public.cart_lines(line) values (jsonb_build_object(
        'sku', it ->> 'sku', 'qty', greatest(1, coalesce((it ->> 'qty')::int, 1)), 'size', coalesce(it ->> 'size', ''),
        'cust', new.customer_id, 'src', 'catalogue', 'req', new.id, 'added', now(),
        'note', coalesce(new.request ->> 'note', '')));
    end loop;
  end if;
  return new;
end $$;
drop trigger if exists al_catalogue_to_cart on public.orders;
create trigger al_catalogue_to_cart after insert on public.orders for each row execute function public.al_catalogue_to_cart();
