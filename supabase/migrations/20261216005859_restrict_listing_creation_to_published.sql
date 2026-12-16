-- Goldanki currently publishes listings immediately; prevent direct API clients
-- from creating hidden draft/paused/sold rows outside the approved workflow.

drop policy if exists "Sellers can create their own listings" on public.listings;
create policy "Sellers can create their own listings"
on public.listings for insert to authenticated
with check (
  (select auth.uid()) = seller_id
  and status = 'published'::public.listing_status
  and published_at is not null
  and (select private.has_current_legal_acceptance())
);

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
      and l.status = 'published'::public.listing_status
  )
  and exists (
    select 1 from storage.objects o
    where o.bucket_id = 'listing-images'
      and o.name = listing_images.storage_path
  )
);

drop policy if exists "Sellers can add Bitcoin wallets to their listings" on public.listing_bitcoin_wallets;
create policy "Sellers can add Bitcoin wallets to their listings"
on public.listing_bitcoin_wallets for insert to authenticated
with check (
  seller_id = (select auth.uid())
  and (select private.has_current_legal_acceptance())
  and exists (
    select 1 from public.listings l
    where l.id = listing_bitcoin_wallets.listing_id
      and l.seller_id = (select auth.uid())
      and l.status = 'published'::public.listing_status
  )
);

drop policy if exists "Sellers can update Bitcoin wallets on their listings" on public.listing_bitcoin_wallets;
create policy "Sellers can update Bitcoin wallets on their listings"
on public.listing_bitcoin_wallets for update to authenticated
using (
  seller_id = (select auth.uid())
  and (select private.has_current_legal_acceptance())
)
with check (
  seller_id = (select auth.uid())
  and (select private.has_current_legal_acceptance())
  and exists (
    select 1 from public.listings l
    where l.id = listing_bitcoin_wallets.listing_id
      and l.seller_id = (select auth.uid())
      and l.status = 'published'::public.listing_status
  )
);

create or replace function private.can_upload_listing_image(
  target_listing_id uuid,
  object_name text
)
returns boolean
language plpgsql
volatile
security definer
set search_path = pg_catalog
as $$
declare
  current_user_id uuid;
  current_object_count integer;
  expected_path_pattern text;
begin
  current_user_id := (select auth.uid());
  if current_user_id is null or target_listing_id is null or object_name is null
     or char_length(object_name) > 512 then
    return false;
  end if;

  if not exists (
    select 1
    from public.legal_acceptances la
    where la.user_id = current_user_id
      and la.terms_version = '2026-12-15'
      and la.privacy_version = '2026-12-15'
  ) then
    return false;
  end if;

  expected_path_pattern :=
    '^' || current_user_id::text || '/' || target_listing_id::text ||
    '/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}[.](jpg|png|webp)$';

  if object_name !~ expected_path_pattern then
    return false;
  end if;

  if not exists (
    select 1
    from public.listings l
    where l.id = target_listing_id
      and l.seller_id = current_user_id
      and l.status = 'published'::public.listing_status
  ) then
    return false;
  end if;

  perform pg_advisory_xact_lock(hashtextextended(target_listing_id::text, 2));

  select count(*) into current_object_count
  from storage.objects o
  where o.bucket_id = 'listing-images'
    and o.name like current_user_id::text || '/' || target_listing_id::text || '/%';

  return current_object_count < 10;
end;
$$;

revoke all on function private.can_upload_listing_image(uuid, text) from public, anon;
grant execute on function private.can_upload_listing_image(uuid, text) to authenticated;
