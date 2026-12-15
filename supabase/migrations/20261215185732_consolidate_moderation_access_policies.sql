drop policy if exists "Users can view their own reports" on public.listing_reports;
drop policy if exists "Moderators can view all listing reports" on public.listing_reports;
create policy "Reporters and moderators can view listing reports"
on public.listing_reports
for select
to authenticated
using (
  reporter_id = (select auth.uid())
  or (select private.is_listing_moderator())
);

drop policy if exists "Published listings and own listings are viewable" on public.listings;
create policy "Published listings, owners, and moderators can view listings"
on public.listings
for select
to anon, authenticated
using (
  status = 'published'::public.listing_status
  or seller_id = (select auth.uid())
  or (select private.is_listing_moderator())
);

drop policy if exists "Sellers can update their own listings" on public.listings;
drop policy if exists "Moderators can update listing status" on public.listings;
create policy "Owners and moderators can update listing status"
on public.listings
for update
to authenticated
using (
  seller_id = (select auth.uid())
  or (select private.is_listing_moderator())
)
with check (
  seller_id = (select auth.uid())
  or (select private.is_listing_moderator())
);

revoke all on public.listings from anon;
grant select on public.listings to anon;
