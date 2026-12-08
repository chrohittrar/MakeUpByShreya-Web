-- Run after appointments.sql. This transaction fails without changes if the
-- bucket or any of these named policies already exist; review existing setup
-- manually instead of accidentally widening access.
begin;
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('portfolio-photos', 'portfolio-photos', true, 10485760, array['image/jpeg', 'image/png', 'image/webp']);

-- Portfolio images are intentionally public. Listing is public as well so the
-- gallery can discover them without exposing the private appointment tables.
create policy "Portfolio photos are publicly listed" on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'portfolio-photos');

create policy "Approved owners upload portfolio photos" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'portfolio-photos' and (select public.is_appointment_owner())
    and name ~ '^((bridal|pre-bridal)|site/(home-hero|about|classes|service-bridal|service-engagement|service-party|showcase-[1-4]))/[0-9a-f-]{36}\.(jpg|png|webp)$');

create policy "Approved owners delete portfolio photos" on storage.objects
  for delete to authenticated
  using (bucket_id = 'portfolio-photos' and (select public.is_appointment_owner()));
-- Restrictive policies protect this bucket even if an existing permissive
-- storage policy also applies. Other buckets retain their existing behavior.
create policy "Portfolio photos require approved uploads" on storage.objects
  as restrictive for insert to anon, authenticated
  with check (case
    when bucket_id <> 'portfolio-photos' then true
    when (select auth.uid()) is null then false
    else (select public.is_appointment_owner())
      and name ~ '^((bridal|pre-bridal)|site/(home-hero|about|classes|service-bridal|service-engagement|service-party|showcase-[1-4]))/[0-9a-f-]{36}\.(jpg|png|webp)$'
  end);
create policy "Portfolio photos require approved deletes" on storage.objects
  as restrictive for delete to anon, authenticated
  using (case
    when bucket_id <> 'portfolio-photos' then true
    when (select auth.uid()) is null then false
    else (select public.is_appointment_owner())
  end);
-- Uploads use new, unique paths. Disallow overwrites or moving objects into or
-- out of this bucket even if a broad update policy exists elsewhere.
create policy "Portfolio photos cannot be updated" on storage.objects
  as restrictive for update to anon, authenticated
  using (bucket_id <> 'portfolio-photos')
  with check (bucket_id <> 'portfolio-photos');
commit;
