alter table public.listings
  add constraint listings_currency_supported
  check (currency in ('BRL', 'USD', 'EUR', 'BTC'));
