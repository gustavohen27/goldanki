-- Prevent users from attaching another seller's public images to their profile,
-- and bound direct Storage uploads for each listing.

alter table public.profiles
  add constraint profiles_avatar_path_owned
  check (avatar_path is null or avatar_path = id::text || '/avatar'),
  add constraint profiles_banner_path_owned
  check (banner_path is null or banner_path = id::text || '/banner');

alter table public.listing_images
  drop constraint if exists listing_images_storage_path_matches_listing;
alter table public.listing_images
  add constraint listing_images_storage_path_matches_listing
  check (
    storage_path ~ (
      '^' || seller_id::text || '/' || listing_id::text ||
      '/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}[.](jpg|png|webp)$'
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
  if current_user_id is null or target_listing_id is null or object_name is null then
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

  perform pg_advisory_xact_lock(hashtextextended(target_listing_id::text, 2));

  if not exists (
    select 1
    from public.listings l
    where l.id = target_listing_id
      and l.seller_id = current_user_id
  ) then
    return false;
  end if;

  select count(*) into current_object_count
  from storage.objects o
  where o.bucket_id = 'listing-images'
    and o.name like current_user_id::text || '/' || target_listing_id::text || '/%';

  return current_object_count < 10;
end;
$$;

revoke all on function private.can_upload_listing_image(uuid, text) from public, anon;
grant execute on function private.can_upload_listing_image(uuid, text) to authenticated;

drop policy if exists "Sellers can upload their own listing images" on storage.objects;
create policy "Sellers can upload their own listing images"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'listing-images'
  and (select private.can_upload_listing_image(
    (storage.foldername(name))[2]::uuid,
    name
  ))
);

-- The profile bucket contains only two public objects per seller.
drop policy if exists "Sellers can upload their own profile photos" on storage.objects;
create policy "Sellers can upload their own profile photos"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'seller-avatars'
  and name in (
    (select auth.uid())::text || '/avatar',
    (select auth.uid())::text || '/banner'
  )
  and (select private.has_current_legal_acceptance())
);

drop policy if exists "Sellers can update their own profile photos" on storage.objects;
create policy "Sellers can update their own profile photos"
on storage.objects for update to authenticated
using (
  bucket_id = 'seller-avatars'
  and name in (
    (select auth.uid())::text || '/avatar',
    (select auth.uid())::text || '/banner'
  )
  and (select private.has_current_legal_acceptance())
)
with check (
  bucket_id = 'seller-avatars'
  and name in (
    (select auth.uid())::text || '/avatar',
    (select auth.uid())::text || '/banner'
  )
  and (select private.has_current_legal_acceptance())
);

drop policy if exists "Sellers can delete their own profile photos" on storage.objects;
create policy "Sellers can delete their own profile photos"
on storage.objects for delete to authenticated
using (
  bucket_id = 'seller-avatars'
  and name in (
    (select auth.uid())::text || '/avatar',
    (select auth.uid())::text || '/banner'
  )
  and (select private.has_current_legal_acceptance())
);
