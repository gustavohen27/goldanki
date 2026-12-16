-- Enforce current Terms and Privacy acceptance at the database boundary.
-- The first acceptance insert remains possible without prior acceptance.

create or replace function private.has_current_legal_acceptance()
returns boolean
language sql
stable
security invoker
set search_path = pg_catalog
as $$
  select exists (
    select 1
    from public.legal_acceptances la
    where la.user_id = (select auth.uid())
      and la.terms_version = '2026-12-15'
      and la.privacy_version = '2026-12-15'
  );
$$;

revoke all on function private.has_current_legal_acceptance() from public, anon;
grant execute on function private.has_current_legal_acceptance() to authenticated;

drop policy if exists "Users can update their own profile" on public.profiles;
create policy "Users can update their own profile" on public.profiles for update to authenticated
using ((select auth.uid()) = id and (select private.has_current_legal_acceptance()))
with check ((select auth.uid()) = id and (select private.has_current_legal_acceptance()));

drop policy if exists "Sellers can create their own listings" on public.listings;
create policy "Sellers can create their own listings" on public.listings for insert to authenticated
with check ((select auth.uid()) = seller_id and (select private.has_current_legal_acceptance()));

drop policy if exists "Sellers can delete their own listings" on public.listings;
create policy "Sellers can delete their own listings" on public.listings for delete to authenticated
using ((select auth.uid()) = seller_id and (select private.has_current_legal_acceptance()));

drop policy if exists "Owners and moderators can update listing status" on public.listings;
create policy "Owners and moderators can update listing status" on public.listings for update to authenticated
using (
  (select private.has_current_legal_acceptance())
  and (seller_id = (select auth.uid()) or (select private.is_listing_moderator()))
)
with check (
  (select private.has_current_legal_acceptance())
  and (seller_id = (select auth.uid()) or (select private.is_listing_moderator()))
);

create or replace function private.prevent_non_moderator_listing_status_change()
returns trigger language plpgsql security invoker set search_path = pg_catalog
as $$
begin
  if old.status is distinct from new.status
     and not (select private.is_listing_moderator()) then
    raise exception 'Only a moderator can change a listing status.' using errcode = '42501';
  end if;
  return new;
end;
$$;
revoke all on function private.prevent_non_moderator_listing_status_change() from public, anon, authenticated;
drop trigger if exists prevent_non_moderator_listing_status_change on public.listings;
create trigger prevent_non_moderator_listing_status_change
before update of status on public.listings for each row
execute function private.prevent_non_moderator_listing_status_change();

drop policy if exists "Sellers can add their own listing images" on public.listing_images;
create policy "Sellers can add their own listing images" on public.listing_images for insert to authenticated
with check (
  (select auth.uid()) = seller_id
  and (select private.has_current_legal_acceptance())
  and exists (select 1 from public.listings l where l.id = listing_images.listing_id and l.seller_id = (select auth.uid()))
);

drop policy if exists "Sellers can update their own listing images" on public.listing_images;
create policy "Sellers can update their own listing images" on public.listing_images for update to authenticated
using ((select auth.uid()) = seller_id and (select private.has_current_legal_acceptance()))
with check (
  (select auth.uid()) = seller_id
  and (select private.has_current_legal_acceptance())
  and exists (select 1 from public.listings l where l.id = listing_images.listing_id and l.seller_id = (select auth.uid()))
);

drop policy if exists "Sellers and moderators can delete listing image records" on public.listing_images;
create policy "Sellers and moderators can delete listing image records" on public.listing_images for delete to authenticated
using (
  (select private.has_current_legal_acceptance())
  and (seller_id = (select auth.uid()) or (select private.is_listing_moderator()))
);

drop policy if exists "Sellers can add Bitcoin wallets to their listings" on public.listing_bitcoin_wallets;
create policy "Sellers can add Bitcoin wallets to their listings" on public.listing_bitcoin_wallets for insert to authenticated
with check (
  seller_id = (select auth.uid())
  and (select private.has_current_legal_acceptance())
  and exists (select 1 from public.listings l where l.id = listing_bitcoin_wallets.listing_id and l.seller_id = (select auth.uid()))
);

drop policy if exists "Sellers can update Bitcoin wallets on their listings" on public.listing_bitcoin_wallets;
create policy "Sellers can update Bitcoin wallets on their listings" on public.listing_bitcoin_wallets for update to authenticated
using (seller_id = (select auth.uid()) and (select private.has_current_legal_acceptance()))
with check (
  seller_id = (select auth.uid())
  and (select private.has_current_legal_acceptance())
  and exists (select 1 from public.listings l where l.id = listing_bitcoin_wallets.listing_id and l.seller_id = (select auth.uid()))
);

drop policy if exists "Sellers can remove Bitcoin wallets from their listings" on public.listing_bitcoin_wallets;
create policy "Sellers can remove Bitcoin wallets from their listings" on public.listing_bitcoin_wallets for delete to authenticated
using (seller_id = (select auth.uid()) and (select private.has_current_legal_acceptance()));

drop policy if exists "Users can save published listings" on public.saved_listings;
create policy "Users can save published listings" on public.saved_listings for insert to authenticated
with check (
  (select auth.uid()) = user_id
  and (select private.has_current_legal_acceptance())
  and exists (select 1 from public.listings where listings.id = saved_listings.listing_id and listings.status = 'published'::public.listing_status)
);

drop policy if exists "Users can remove their own saved listings" on public.saved_listings;
create policy "Users can remove their own saved listings" on public.saved_listings for delete to authenticated
using ((select auth.uid()) = user_id and (select private.has_current_legal_acceptance()));

drop policy if exists "Authenticated users can report eligible listings" on public.listing_reports;
create policy "Authenticated users can report eligible listings" on public.listing_reports for insert to authenticated
with check (
  (select auth.uid()) = reporter_id
  and (select private.has_current_legal_acceptance())
  and exists (
    select 1 from public.listings l
    where l.id = listing_reports.listing_id
      and l.status = 'published'::public.listing_status
      and l.seller_id <> (select auth.uid())
  )
);

drop policy if exists "Moderators can update listing report status" on public.listing_reports;
create policy "Moderators can update listing report status" on public.listing_reports for update to authenticated
using ((select private.has_current_legal_acceptance()) and (select private.is_listing_moderator()))
with check ((select private.has_current_legal_acceptance()) and (select private.is_listing_moderator()));

drop policy if exists "Sellers can add their private contact details" on public.seller_private_contacts;
create policy "Sellers can add their private contact details" on public.seller_private_contacts for insert to authenticated
with check ((select auth.uid()) = seller_id and (select private.has_current_legal_acceptance()));

drop policy if exists "Sellers can update their private contact details" on public.seller_private_contacts;
create policy "Sellers can update their private contact details" on public.seller_private_contacts for update to authenticated
using ((select auth.uid()) = seller_id and (select private.has_current_legal_acceptance()))
with check ((select auth.uid()) = seller_id and (select private.has_current_legal_acceptance()));

drop policy if exists "Sellers can delete their private contact details" on public.seller_private_contacts;
create policy "Sellers can delete their private contact details" on public.seller_private_contacts for delete to authenticated
using ((select auth.uid()) = seller_id and (select private.has_current_legal_acceptance()));

drop policy if exists "Sellers can add their private Bitcoin wallet" on public.seller_private_wallets;
create policy "Sellers can add their private Bitcoin wallet" on public.seller_private_wallets for insert to authenticated
with check ((select auth.uid()) = seller_id and (select private.has_current_legal_acceptance()));

drop policy if exists "Sellers can update their private Bitcoin wallet" on public.seller_private_wallets;
create policy "Sellers can update their private Bitcoin wallet" on public.seller_private_wallets for update to authenticated
using ((select auth.uid()) = seller_id and (select private.has_current_legal_acceptance()))
with check ((select auth.uid()) = seller_id and (select private.has_current_legal_acceptance()));

drop policy if exists "Sellers can delete their private Bitcoin wallet" on public.seller_private_wallets;
create policy "Sellers can delete their private Bitcoin wallet" on public.seller_private_wallets for delete to authenticated
using ((select auth.uid()) = seller_id and (select private.has_current_legal_acceptance()));

drop policy if exists "Sellers can publish their own contact details" on public.seller_public_contacts;
create policy "Sellers can publish their own contact details" on public.seller_public_contacts for insert to authenticated
with check ((select auth.uid()) = seller_id and (select private.has_current_legal_acceptance()));

drop policy if exists "Sellers can update their own public contact details" on public.seller_public_contacts;
create policy "Sellers can update their own public contact details" on public.seller_public_contacts for update to authenticated
using ((select auth.uid()) = seller_id and (select private.has_current_legal_acceptance()))
with check ((select auth.uid()) = seller_id and (select private.has_current_legal_acceptance()));

drop policy if exists "Sellers can remove their own public contact details" on public.seller_public_contacts;
create policy "Sellers can remove their own public contact details" on public.seller_public_contacts for delete to authenticated
using ((select auth.uid()) = seller_id and (select private.has_current_legal_acceptance()));

drop policy if exists "Sellers can upload their own listing images" on storage.objects;
create policy "Sellers can upload their own listing images" on storage.objects for insert to authenticated
with check (
  bucket_id = 'listing-images'
  and (storage.foldername(name))[1] = (select auth.uid())::text
  and (select private.has_current_legal_acceptance())
  and exists (
    select 1 from public.listings
    where listings.id::text = (storage.foldername(objects.name))[2]
      and listings.seller_id = (select auth.uid())
  )
);

drop policy if exists "Sellers and moderators can delete listing images" on storage.objects;
create policy "Sellers and moderators can delete listing images" on storage.objects for delete to authenticated
using (
  bucket_id = 'listing-images'
  and (select private.has_current_legal_acceptance())
  and ((storage.foldername(name))[1] = (select auth.uid())::text or (select private.is_listing_moderator()))
);

drop policy if exists "Sellers can upload their own profile photos" on storage.objects;
create policy "Sellers can upload their own profile photos" on storage.objects for insert to authenticated
with check (
  bucket_id = 'seller-avatars'
  and (storage.foldername(name))[1] = (select auth.uid())::text
  and (select private.has_current_legal_acceptance())
);

drop policy if exists "Sellers can update their own profile photos" on storage.objects;
create policy "Sellers can update their own profile photos" on storage.objects for update to authenticated
using (
  bucket_id = 'seller-avatars'
  and (storage.foldername(name))[1] = (select auth.uid())::text
  and (select private.has_current_legal_acceptance())
)
with check (
  bucket_id = 'seller-avatars'
  and (storage.foldername(name))[1] = (select auth.uid())::text
  and (select private.has_current_legal_acceptance())
);

drop policy if exists "Sellers can delete their own profile photos" on storage.objects;
create policy "Sellers can delete their own profile photos" on storage.objects for delete to authenticated
using (
  bucket_id = 'seller-avatars'
  and (storage.foldername(name))[1] = (select auth.uid())::text
  and (select private.has_current_legal_acceptance())
);
