-- Moderators must still be able to retrieve image paths after hiding a listing,
-- so they can remove public Storage objects during moderation cleanup.
drop policy if exists "Listing images follow listing visibility" on public.listing_images;
create policy "Listing images follow listing visibility"
on public.listing_images for select to anon, authenticated
using (
  (select private.is_listing_moderator())
  or exists (
    select 1
    from public.listings l
    where l.id = listing_images.listing_id
      and (
        l.status = 'published'::public.listing_status
        or l.seller_id = (select auth.uid())
      )
  )
);
