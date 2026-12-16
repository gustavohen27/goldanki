-- Keep private moderator checks out of policies evaluated by the anon role.
drop policy if exists "Listing images follow listing visibility" on public.listing_images;
drop policy if exists "Public can view published listing images" on public.listing_images;
drop policy if exists "Authenticated users can view listing images" on public.listing_images;

create policy "Public can view published listing images"
on public.listing_images for select to anon
using (
  exists (
    select 1
    from public.listings l
    where l.id = listing_images.listing_id
      and l.status = 'published'::public.listing_status
  )
);

create policy "Authenticated users can view listing images"
on public.listing_images for select to authenticated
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
