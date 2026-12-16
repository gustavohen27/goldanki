drop policy if exists "Published listings, owners, and moderators can view listings" on public.listings;

create policy "Anyone can view published listings"
on public.listings
for select
to anon
using (status = 'published'::public.listing_status);

create policy "Authenticated users can view published listings, own listings, and moderator listings"
on public.listings
for select
to authenticated
using (
  status = 'published'::public.listing_status
  or seller_id = (select auth.uid())
  or (select private.is_listing_moderator())
);
