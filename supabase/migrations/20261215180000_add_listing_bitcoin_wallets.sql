-- Allow sellers to optionally publish a Bitcoin on-chain receiving address per listing.
-- A wallet is public only when its listing is published and the seller has added a wallet row.

create table public.listing_bitcoin_wallets (
  listing_id uuid primary key references public.listings(id) on delete cascade,
  seller_id uuid not null references public.profiles(id) on delete cascade,
  bitcoin_address text not null,
  updated_at timestamptz not null default now(),
  constraint listing_bitcoin_wallets_address_not_blank
    check (length(btrim(bitcoin_address)) between 26 and 90),
  constraint listing_bitcoin_wallets_btc_address_format
    check (
      lower(bitcoin_address) ~ '^(bc1[ac-hj-np-z02-9]{11,71}|[13][a-km-zA-HJ-NP-Z1-9]{25,34})$'
    )
);

create index listing_bitcoin_wallets_seller_id_idx
  on public.listing_bitcoin_wallets (seller_id);

alter table public.listing_bitcoin_wallets enable row level security;

grant select on public.listing_bitcoin_wallets to anon, authenticated;
grant insert, update, delete on public.listing_bitcoin_wallets to authenticated;

create policy "Published listing Bitcoin wallets are public"
on public.listing_bitcoin_wallets
for select
to anon, authenticated
using (
  exists (
    select 1
    from public.listings
    where listings.id = listing_bitcoin_wallets.listing_id
      and listings.seller_id = listing_bitcoin_wallets.seller_id
      and listings.status = 'published'
  )
  or (select auth.uid()) = seller_id
);

create policy "Sellers can add Bitcoin wallets to their listings"
on public.listing_bitcoin_wallets
for insert
to authenticated
with check (
  (select auth.uid()) = seller_id
  and exists (
    select 1
    from public.listings
    where listings.id = listing_bitcoin_wallets.listing_id
      and listings.seller_id = (select auth.uid())
  )
);

create policy "Sellers can update Bitcoin wallets on their listings"
on public.listing_bitcoin_wallets
for update
to authenticated
using ((select auth.uid()) = seller_id)
with check (
  (select auth.uid()) = seller_id
  and exists (
    select 1
    from public.listings
    where listings.id = listing_bitcoin_wallets.listing_id
      and listings.seller_id = (select auth.uid())
  )
);

create policy "Sellers can remove Bitcoin wallets from their listings"
on public.listing_bitcoin_wallets
for delete
to authenticated
using ((select auth.uid()) = seller_id);