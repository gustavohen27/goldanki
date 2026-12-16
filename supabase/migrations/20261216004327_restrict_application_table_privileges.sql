-- Remove broad table privileges and restore only the operations used by Goldanki.
-- RLS remains the row-level authorization layer; these grants are the privilege boundary.

revoke all privileges on table public.categories from anon, authenticated;
grant select on table public.categories to anon, authenticated;

revoke all privileges on table public.profiles from anon, authenticated;
grant select on table public.profiles to anon, authenticated;
grant update (
  display_name, username, avatar_path, bio, city, state, country, banner_path, updated_at
) on table public.profiles to authenticated;

revoke all privileges on table public.listings from anon, authenticated;
grant select on table public.listings to anon, authenticated;
grant insert, delete on table public.listings to authenticated;
grant update (
  status,
  category_id, title, description, kind, product_format, condition,
  price, currency, is_price_negotiable, accepted_payment_methods,
  city, state, country, updated_at
) on table public.listings to authenticated;

revoke all privileges on table public.listing_images from anon, authenticated;
grant select on table public.listing_images to anon, authenticated;
grant insert, delete on table public.listing_images to authenticated;

revoke all privileges on table public.listing_reports from anon, authenticated;
grant select, insert on table public.listing_reports to authenticated;
grant update (status) on table public.listing_reports to authenticated;

revoke all privileges on table public.saved_listings from anon, authenticated;
grant select, insert, delete on table public.saved_listings to authenticated;

-- The legacy favorites table is no longer used by the application.
revoke all privileges on table public.favorites from anon, authenticated;

revoke all privileges on table public.seller_private_contacts from anon, authenticated;
grant select, insert, update, delete on table public.seller_private_contacts to authenticated;

revoke all privileges on table public.seller_private_wallets from anon, authenticated;
grant select, insert, update, delete on table public.seller_private_wallets to authenticated;

revoke all privileges on table public.seller_public_contacts from anon, authenticated;
grant select on table public.seller_public_contacts to anon, authenticated;
grant insert, update, delete on table public.seller_public_contacts to authenticated;

revoke all privileges on table public.listing_bitcoin_wallets from anon, authenticated;
grant select on table public.listing_bitcoin_wallets to anon, authenticated;
grant insert, update, delete on table public.listing_bitcoin_wallets to authenticated;

revoke all privileges on table public.legal_acceptances from anon, authenticated;
revoke insert (user_id, terms_version, privacy_version) on table public.legal_acceptances from authenticated;
grant select on table public.legal_acceptances to authenticated;
grant insert (user_id, terms_version, privacy_version) on table public.legal_acceptances to authenticated;
