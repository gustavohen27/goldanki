-- Let the database generate timestamps and moderation status on inserts.
-- This prevents clients from self-resolving reports or manipulating listing recency.

alter table public.listings
  alter column published_at set default now();

revoke insert on table public.listings from authenticated;
grant insert (
  seller_id,
  category_id,
  title,
  slug,
  description,
  kind,
  product_format,
  condition,
  price,
  currency,
  is_price_negotiable,
  accepted_payment_methods,
  city,
  state,
  country,
  status
) on table public.listings to authenticated;

revoke insert on table public.listing_reports from authenticated;
grant insert (
  reporter_id,
  listing_id,
  reason,
  details
) on table public.listing_reports to authenticated;

revoke insert on table public.listing_images from authenticated;
grant insert (
  listing_id,
  seller_id,
  storage_path,
  alt_text,
  sort_order
) on table public.listing_images to authenticated;

revoke insert on table public.saved_listings from authenticated;
grant insert (
  user_id,
  listing_id
) on table public.saved_listings to authenticated;

revoke insert on table public.listing_bitcoin_wallets from authenticated;
grant insert (
  listing_id,
  seller_id,
  bitcoin_address
) on table public.listing_bitcoin_wallets to authenticated;
