-- Add database-level input validation so direct Data API writes cannot bypass
-- the validation already performed by Goldanki's server actions.

alter table public.profiles
  add constraint profiles_display_name_length
  check (char_length(btrim(display_name)) between 2 and 60),
  add constraint profiles_bio_length
  check (bio is null or char_length(bio) <= 500),
  add constraint profiles_location_lengths
  check (
    char_length(coalesce(city, '')) <= 80
    and char_length(coalesce(state, '')) <= 80
    and char_length(country) <= 80
  ),
  add constraint profiles_username_lowercase
  check (username is null or username = lower(username));

alter table public.listings
  add constraint listings_location_lengths
  check (
    char_length(coalesce(city, '')) <= 80
    and char_length(coalesce(state, '')) <= 80
    and char_length(country) <= 80
  ),
  add constraint listings_price_precision
  check (
    price is null
    or price = round(price, case when currency = 'BTC' then 8 else 2 end)
  ),
  add constraint listings_slug_format
  check (
    char_length(slug) <= 100
    and slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'
  );

alter table public.listing_images
  add constraint listing_images_alt_text_length
  check (alt_text is null or char_length(alt_text) <= 100),
  add constraint listing_images_storage_path_length
  check (char_length(storage_path) <= 512);

alter table public.listing_reports
  add constraint listing_reports_reason_allowed
  check (reason = any (array[
    'Fraud or scam',
    'Prohibited or illegal item',
    'Misleading information',
    'Duplicate listing',
    'Other'
  ]));

alter table public.seller_private_contacts
  add constraint seller_private_contacts_whatsapp_valid
  check (
    contact_whatsapp is null
    or (
      char_length(contact_whatsapp) <= 40
      and contact_whatsapp ~ '^[+0-9().[:space:]-]+$'
      and length(regexp_replace(contact_whatsapp, '[^0-9]', '', 'g')) between 8 and 15
    )
  ),
  add constraint seller_private_contacts_telegram_length
  check (contact_telegram is null or char_length(contact_telegram) <= 80),
  add constraint seller_private_contacts_email_valid
  check (
    contact_email is null
    or (
      char_length(contact_email) <= 254
      and contact_email ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
    )
  );

alter table public.seller_public_contacts
  add constraint seller_public_contacts_whatsapp_valid
  check (
    contact_whatsapp is null
    or (
      char_length(contact_whatsapp) <= 40
      and contact_whatsapp ~ '^[+0-9().[:space:]-]+$'
      and length(regexp_replace(contact_whatsapp, '[^0-9]', '', 'g')) between 8 and 15
    )
  ),
  add constraint seller_public_contacts_telegram_length
  check (contact_telegram is null or char_length(contact_telegram) <= 80),
  add constraint seller_public_contacts_email_valid
  check (
    contact_email is null
    or (
      char_length(contact_email) <= 254
      and contact_email ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
    )
  ),
  add constraint seller_public_contacts_bitcoin_address_valid
  check (
    bitcoin_address is null
    or bitcoin_address ~ '^(bc1[qpzry9x8gf2tvdw0s3jn54khce6mua7l]{11,71}|[13][123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz]{25,34})$'
  );

alter table public.seller_private_wallets
  add constraint seller_private_wallets_bitcoin_address_strict
  check (
    char_length(btrim(bitcoin_address)) between 26 and 90
    and bitcoin_address ~ '^(bc1[qpzry9x8gf2tvdw0s3jn54khce6mua7l]{11,71}|[13][123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz]{25,34})$'
  );
