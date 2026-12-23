-- Dec 23 (Albert): business cards on Contacts. Private bucket, team-only (same rules as the customers table).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('contact-cards', 'contact-cards', false, 8388608, array['image/jpeg','image/png','image/webp','image/heic','image/heif'])
on conflict (id) do nothing;
create policy "contact cards read for team" on storage.objects for select to authenticated
  using (bucket_id = 'contact-cards' and (select public.sees('Customers')));
create policy "contact cards upload for team" on storage.objects for insert to authenticated
  with check (bucket_id = 'contact-cards' and (select public.can_write()) and (select public.sees('Customers')));
create policy "contact cards update for team" on storage.objects for update to authenticated
  using (bucket_id = 'contact-cards' and (select public.can_write()) and (select public.sees('Customers')))
  with check (bucket_id = 'contact-cards' and (select public.can_write()) and (select public.sees('Customers')));
create policy "contact cards delete for team" on storage.objects for delete to authenticated
  using (bucket_id = 'contact-cards' and (select public.can_write()) and (select public.sees('Customers')));
