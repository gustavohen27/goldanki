create table public.seller_public_contacts (
  seller_id uuid primary key references public.profiles(id) on delete cascade,
  contact_whatsapp text,
  contact_telegram text,
  contact_email text,
  updated_at timestamptz not null default now(),
  constraint seller_public_contacts_has_value check (
    contact_whatsapp is not null or contact_telegram is not null or contact_email is not null
  )
);

alter table public.seller_public_contacts enable row level security;
grant select on public.seller_public_contacts to anon, authenticated;
grant insert, update, delete on public.seller_public_contacts to authenticated;

create policy "Public seller contacts are viewable"
on public.seller_public_contacts for select
to anon, authenticated
using (true);

create policy "Sellers can publish their own contact details"
on public.seller_public_contacts for insert
to authenticated
with check ((select auth.uid()) = seller_id);

create policy "Sellers can update their own public contact details"
on public.seller_public_contacts for update
to authenticated
using ((select auth.uid()) = seller_id)
with check ((select auth.uid()) = seller_id);

create policy "Sellers can remove their own public contact details"
on public.seller_public_contacts for delete
to authenticated
using ((select auth.uid()) = seller_id);