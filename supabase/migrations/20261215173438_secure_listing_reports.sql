-- Secure public listing report submissions.
alter table public.listing_reports
  add constraint listing_reports_details_length
  check (details is null or char_length(details) <= 1000);

create unique index listing_reports_one_per_user_listing_idx
  on public.listing_reports (reporter_id, listing_id);

drop policy if exists "Authenticated users can report listings" on public.listing_reports;

create policy "Authenticated users can report eligible listings"
on public.listing_reports
for insert
to authenticated
with check (
  (select auth.uid()) = reporter_id
  and exists (
    select 1
    from public.listings l
    where l.id = listing_id
      and l.status = 'published'
      and l.seller_id <> (select auth.uid())
  )
);
