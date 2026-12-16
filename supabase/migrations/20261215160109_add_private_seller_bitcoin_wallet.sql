create table public.seller_private_wallets (
  seller_id uuid primary key references public.profiles(id) on delete cascade,
  bitcoin_address text not null,
  updated_at timestamptz not null default now(),
  constraint seller_private_wallets_address_format check (
    length(btrim(bitcoin_address)) between 26 and 90
    and lower(bitcoin_address) ~ '^(bc1[ac-hj-np-z02-9]{11,71}|[13][a-km-zA-HJ-NP-Z1-9]{25,34})$'
  )
);

alter table public.seller_private_wallets enable row level security;
grant select, insert, update, delete on public.seller_private_wallets to authenticated;

create policy "Sellers can view their private Bitcoin wallet"
on public.seller_private_wallets for select
to authenticated
using ((select auth.uid()) = seller_id);

create policy "Sellers can add their private Bitcoin wallet"
on public.seller_private_wallets for insert
to authenticated
with check ((select auth.uid()) = seller_id);

create policy "Sellers can update their private Bitcoin wallet"
on public.seller_private_wallets for update
to authenticated
using ((select auth.uid()) = seller_id)
with check ((select auth.uid()) = seller_id);

create policy "Sellers can delete their private Bitcoin wallet"
on public.seller_private_wallets for delete
to authenticated
using ((select auth.uid()) = seller_id);