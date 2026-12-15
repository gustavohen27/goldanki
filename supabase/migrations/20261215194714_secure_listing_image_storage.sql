alter table public.listings drop column if exists image_paths;

drop policy if exists "Sellers can upload their own listing images" on storage.objects;
create policy "Sellers can upload their own listing images"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'listing-images'
  and (storage.foldername(name))[1] = (select auth.uid())::text
  and exists (
    select 1
    from public.listings
    where listings.id::text = (storage.foldername(name))[2]
      and listings.seller_id = (select auth.uid())
  )
);

drop policy if exists "Sellers can delete their own listing images" on storage.objects;
create policy "Sellers and moderators can delete listing images"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'listing-images'
  and (
    (storage.foldername(name))[1] = (select auth.uid())::text
    or (select private.is_listing_moderator())
  )
);

drop policy if exists "Sellers can delete their own listing images" on public.listing_images;
create policy "Sellers and moderators can delete listing image records"
on public.listing_images
for delete
to authenticated
using (
  seller_id = (select auth.uid())
  or (select private.is_listing_moderator())
);

alter table public.listing_images
  add constraint listing_images_sort_order_range
  check (sort_order between 0 and 4);

create unique index if not exists listing_images_listing_sort_order_idx
  on public.listing_images (listing_id, sort_order);

create index if not exists listing_images_listing_id_idx
  on public.listing_images (listing_id);
