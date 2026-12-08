-- Run once in the Supabase SQL Editor as the project owner on a fresh schema.
-- This transaction fails without changes if any named objects already exist.
-- Review and migrate existing objects and policies manually before proceeding.
begin;
-- Add an authorized account to appointment_owners after creating it in Auth.
create table public.appointment_owners (
  user_id uuid primary key references auth.users(id) on delete cascade
);
alter table public.appointment_owners enable row level security;
revoke all on public.appointment_owners from public, anon, authenticated;

-- The allowlist is not readable or writable from the browser. This narrowly
-- scoped function lets RLS check it without exposing its contents.
create function public.is_appointment_owner()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.appointment_owners where user_id = (select auth.uid())
  );
$$;
revoke all on function public.is_appointment_owner() from public, anon;
grant execute on function public.is_appointment_owner() to authenticated;

create table public.appointments (
  owner_id uuid not null references auth.users(id) on delete cascade,
  id text not null,
  title text not null check (length(trim(title)) between 1 and 200),
  starts_at timestamptz not null,
  ends_at timestamptz not null check (ends_at > starts_at),
  location text not null default '',
  notes text not null default '',
  created_at timestamptz not null default now(),
  primary key (owner_id, id)
);
create index appointments_owner_start_idx on public.appointments (owner_id, starts_at);
alter table public.appointments enable row level security;
revoke all on public.appointments from public, anon, authenticated;
grant select, insert, update, delete on public.appointments to authenticated;

create policy "Owners can read appointments" on public.appointments for select to authenticated
  using (owner_id = (select auth.uid()) and (select public.is_appointment_owner()));
create policy "Owners can create appointments" on public.appointments for insert to authenticated
  with check (owner_id = (select auth.uid()) and (select public.is_appointment_owner()));
create policy "Owners can change appointments" on public.appointments for update to authenticated
  using (owner_id = (select auth.uid()) and (select public.is_appointment_owner()))
  with check (owner_id = (select auth.uid()) and (select public.is_appointment_owner()));
create policy "Owners can delete appointments" on public.appointments for delete to authenticated
  using (owner_id = (select auth.uid()) and (select public.is_appointment_owner()));

commit;
