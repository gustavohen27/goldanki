create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
grant usage on schema private to authenticated;

create table if not exists private.moderator_emails (
  email text primary key,
  created_at timestamptz not null default now(),
  constraint moderator_emails_lowercase check (email = lower(btrim(email)))
);
revoke all on table private.moderator_emails from public, anon, authenticated;

insert into private.moderator_emails (email)
values ('goldanki@protonmail.com')
on conflict (email) do nothing;

create or replace function private.is_listing_moderator()
returns boolean
language sql
stable
security definer
set search_path = pg_catalog
as $$
  select exists (
    select 1
    from auth.users as u
    join private.moderator_emails as m
      on m.email = lower(u.email)
    where u.id = (select auth.uid())
      and u.email_confirmed_at is not null
  );
$$;

revoke all on function private.is_listing_moderator() from public, anon;
grant execute on function private.is_listing_moderator() to authenticated;

revoke all on public.listing_reports from anon;
revoke update, delete, truncate, references, trigger on public.listing_reports from authenticated;
grant select, insert on public.listing_reports to authenticated;
grant update (status) on public.listing_reports to authenticated;

drop policy if exists "Moderators can view all listing reports" on public.listing_reports;
create policy "Moderators can view all listing reports"
on public.listing_reports
for select
to authenticated
using ((select private.is_listing_moderator()));

drop policy if exists "Moderators can update listing report status" on public.listing_reports;
create policy "Moderators can update listing report status"
on public.listing_reports
for update
to authenticated
using ((select private.is_listing_moderator()))
with check ((select private.is_listing_moderator()));

revoke update on public.listings from authenticated;
grant update (status) on public.listings to authenticated;

drop policy if exists "Moderators can update listing status" on public.listings;
create policy "Moderators can update listing status"
on public.listings
for update
to authenticated
using ((select private.is_listing_moderator()))
with check ((select private.is_listing_moderator()));
