revoke all on public.seller_private_wallets from authenticated;
revoke all on public.seller_public_contacts from authenticated;
revoke all on public.listing_bitcoin_wallets from authenticated;

grant select, insert, update, delete on public.seller_private_wallets to authenticated;
grant select, insert, update, delete on public.seller_public_contacts to authenticated;
grant select, insert, update, delete on public.listing_bitcoin_wallets to authenticated;