-- Keep seller contact details private. Public profile reads must never expose
-- WhatsApp numbers, Telegram handles, or email addresses by selecting profiles.

create table public.seller_private_contacts (
  seller_id uuid primary key references public.profiles(id) on delete cascade,
  contact_whatsapp text,
  contact_telegram text,
  contact_email text,
  updated_at timestamptz not null default now()
);

alter table public.seller_private_contacts enable row level security;

create policy "Sellers can view their private contact details"
on public.seller_private_contacts for select to authenticated
using ((select auth.uid()) = seller_id);

create policy "Sellers can add their private contact details"
on public.seller_private_contacts for insert to authenticated
with check ((select auth.uid()) = seller_id);

create policy "Sellers can update their private contact details"
on public.seller_private_contacts for update to authenticated
using ((select auth.uid()) = seller_id)
with check ((select auth.uid()) = seller_id);

create policy "Sellers can delete their private contact details"
on public.seller_private_contacts for delete to authenticated
using ((select auth.uid()) = seller_id);

revoke all on public.seller_private_contacts from anon, authenticated;
grant select, insert, update, delete on public.seller_private_contacts to authenticated;

alter table public.profiles
  drop column if exists contact_whatsapp,
  drop column if exists contact_telegram,
  drop column if exists contact_email;
