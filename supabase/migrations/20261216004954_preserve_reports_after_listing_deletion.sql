-- Preserve moderation evidence if a seller permanently deletes a listing.
alter table public.listing_reports
  alter column listing_id drop not null;

alter table public.listing_reports
  drop constraint if exists listing_reports_listing_id_fkey;

alter table public.listing_reports
  add constraint listing_reports_listing_id_fkey
  foreign key (listing_id)
  references public.listings(id)
  on delete set null;
