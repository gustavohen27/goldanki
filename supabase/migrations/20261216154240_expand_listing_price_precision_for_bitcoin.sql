-- Preserve Bitcoin listing prices with up to eight decimal places.
alter table public.listings
  alter column price type numeric(20,8)
  using price::numeric(20,8);
