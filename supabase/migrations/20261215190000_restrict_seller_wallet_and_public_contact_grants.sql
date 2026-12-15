revoke all on public.seller_private_wallets from anon;
revoke all on public.seller_public_contacts from anon;
revoke all on public.listing_bitcoin_wallets from anon;

grant select on public.seller_public_contacts to anon;
grant select on public.listing_bitcoin_wallets to anon;

revoke all on public.seller_private_wallets from public;
revoke all on public.seller_private_wallets from anon;
grant select, insert, update, delete on public.seller_private_wallets to authenticated;