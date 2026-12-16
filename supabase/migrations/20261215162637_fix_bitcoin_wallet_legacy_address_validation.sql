alter table public.seller_private_wallets
drop constraint if exists seller_private_wallets_address_format;

alter table public.seller_private_wallets
add constraint seller_private_wallets_address_format check (
  length(btrim(bitcoin_address)) between 26 and 90
  and (
    lower(bitcoin_address) ~ '^bc1[ac-hj-np-z02-9]{11,71}$'
    or bitcoin_address ~ '^[13][a-km-zA-HJ-NP-Z1-9]{25,34}$'
  )
);