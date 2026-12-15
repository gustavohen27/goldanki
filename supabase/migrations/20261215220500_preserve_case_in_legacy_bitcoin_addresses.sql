alter table public.listing_bitcoin_wallets
  drop constraint if exists listing_bitcoin_wallets_btc_address_format;

alter table public.listing_bitcoin_wallets
  add constraint listing_bitcoin_wallets_btc_address_format
  check (
    bitcoin_address ~ '^(bc1[qpzry9x8gf2tvdw0s3jn54khce6mua7l]{11,71}|[13][123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz]{25,34})$'
  );
