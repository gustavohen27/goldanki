drop policy if exists "Sellers manage their own listing images" on public.listing_images;
create policy "Sellers can add their own listing images"
on public.listing_images for insert to authenticated
with check (
  (select auth.uid()) = seller_id
  and exists (select 1 from public.listings l where l.id = listing_id and l.seller_id = (select auth.uid()))
);
create policy "Sellers can update their own listing images"
on public.listing_images for update to authenticated
using ((select auth.uid()) = seller_id)
with check (
  (select auth.uid()) = seller_id
  and exists (select 1 from public.listings l where l.id = listing_id and l.seller_id = (select auth.uid()))
);
create policy "Sellers can delete their own listing images"
on public.listing_images for delete to authenticated
using ((select auth.uid()) = seller_id);
