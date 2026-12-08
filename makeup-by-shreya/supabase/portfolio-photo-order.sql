-- Run once in the Supabase SQL Editor after appointments.sql. Existing photos
-- stay in Storage; this table contains only their optional display order.
begin;

create table public.portfolio_photo_order (
  id smallint primary key default 1 check (id = 1),
  photo_paths text[] not null default '{}'
);

alter table public.portfolio_photo_order enable row level security;
revoke all on public.portfolio_photo_order from public, anon, authenticated;
grant select on public.portfolio_photo_order to anon, authenticated;
grant insert, update on public.portfolio_photo_order to authenticated;

create policy "Anyone can read portfolio photo order"
  on public.portfolio_photo_order for select to anon, authenticated using (true);
create policy "Approved owners can create portfolio photo order"
  on public.portfolio_photo_order for insert to authenticated
  with check ((select public.is_appointment_owner()));
create policy "Approved owners can update portfolio photo order"
  on public.portfolio_photo_order for update to authenticated
  using ((select public.is_appointment_owner()))
  with check ((select public.is_appointment_owner()));

commit;
