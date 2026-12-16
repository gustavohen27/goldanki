alter table public.seller_public_contacts drop constraint if exists seller_public_contacts_has_value;
alter table public.seller_public_contacts add constraint seller_public_contacts_has_value check (
  contact_whatsapp is not null
  or contact_telegram is not null
  or contact_email is not null
  or bitcoin_address is not null
);
