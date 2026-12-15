create table public.saved_listings (
  user_id uuid not null references auth.users (id) on delete cascade,
  listing_id uuid not null references public.listings (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, listing_id)
);

create index saved_listings_user_created_idx
  on public.saved_listings (user_id, created_at desc);

alter table public.saved_listings enable row level security;

grant select, insert, delete on public.saved_listings to authenticated;

create policy "Users can view their own saved listings"
  on public.saved_listings
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can save published listings"
  on public.saved_listings
  for insert
  to authenticated
  with check (
    (select auth.uid()) = user_id
    and exists (
      select 1
      from public.listings
      where listings.id = listing_id
        and listings.status = 'published'
    )
  );

create policy "Users can remove their own saved listings"
  on public.saved_listings
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);
