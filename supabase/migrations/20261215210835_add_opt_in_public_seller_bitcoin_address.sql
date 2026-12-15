alter table public.seller_public_contacts add column if not exists bitcoin_address text;

grant select (bitcoin_address) on table public.seller_public_contacts to anon, authenticated;
grant insert (bitcoin_address) on table public.seller_public_contacts to authenticated;
grant update (bitcoin_address) on table public.seller_public_contacts to authenticated;
