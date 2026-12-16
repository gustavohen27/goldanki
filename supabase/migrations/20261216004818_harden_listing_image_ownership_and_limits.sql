-- Keep each listing image tied to the seller's own listing path.
alter table public.listing_images
  add constraint listing_images_storage_path_matches_listing
  check (storage_path like seller_id::text || '/' || listing_id::text || '/%');

drop policy if exists "Sellers can add their own listing images" on public.listing_images;
create policy "Sellers can add their own listing images"
on public.listing_images for insert to authenticated
with check (
  (select auth.uid()) = seller_id
  and (select private.has_current_legal_acceptance())
  and storage_path like seller_id::text || '/' || listing_id::text || '/%'
  and exists (
    select 1 from public.listings l
    where l.id = listing_images.listing_id
      and l.seller_id = (select auth.uid())
  )
  and exists (
    select 1 from storage.objects o
    where o.bucket_id = 'listing-images'
      and o.name = listing_images.storage_path
  )
);

drop policy if exists "Sellers can update their own listing images" on public.listing_images;
create policy "Sellers can update their own listing images"
on public.listing_images for update to authenticated
using (
  (select auth.uid()) = seller_id
  and (select private.has_current_legal_acceptance())
)
with check (
  (select auth.uid()) = seller_id
  and (select private.has_current_legal_acceptance())
  and storage_path like seller_id::text || '/' || listing_id::text || '/%'
  and exists (
    select 1 from public.listings l
    where l.id = listing_images.listing_id
      and l.seller_id = (select auth.uid())
  )
  and exists (
    select 1 from storage.objects o
    where o.bucket_id = 'listing-images'
      and o.name = listing_images.storage_path
  )
);

-- The UI limit is five. This database backstop allows a short replacement
-- window (old photos plus new photos) while preventing unbounded row growth.
create or replace function public.enforce_listing_image_limit()
returns trigger
language plpgsql
security invoker
set search_path = pg_catalog
as $$
declare
  image_count integer;
begin
  perform pg_advisory_xact_lock(hashtextextended(new.listing_id::text, 1));
  select count(*) into image_count
  from public.listing_images
  where listing_id = new.listing_id
    and id is distinct from new.id;

  if image_count >= 10 then
    raise exception 'A listing cannot temporarily contain more than ten image records.'
      using errcode = 'check_violation';
  end if;
  return new;
end;
$$;

revoke all on function public.enforce_listing_image_limit() from public, anon, authenticated;
drop trigger if exists listing_images_enforce_limit on public.listing_images;
create trigger listing_images_enforce_limit
before insert on public.listing_images
for each row execute function public.enforce_listing_image_limit();
