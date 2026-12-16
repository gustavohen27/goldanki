-- Goldanki initial marketplace schema.
-- Reproducible baseline for the Supabase database.

create extension if not exists pgcrypto;

create type public.listing_status as enum ('draft', 'published', 'paused', 'sold', 'removed');
create type public.listing_kind as enum ('product', 'service');
create type public.product_format as enum ('physical', 'digital');
create type public.product_condition as enum ('new', 'used', 'not_applicable');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'Goldanki seller',
  username text unique,
  avatar_path text,
  bio text,
  city text,
  state text,
  country text not null default 'BR',
  contact_whatsapp text,
  contact_telegram text,
  contact_email text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_username_format check (username is null or username ~ '^[a-zA-Z0-9_]{3,24}$')
);

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  parent_id uuid references public.categories(id) on delete restrict,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.listings (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references public.profiles(id) on delete cascade,
  category_id uuid not null references public.categories(id) on delete restrict,
  title text not null,
  slug text not null,
  description text not null,
  kind public.listing_kind not null default 'product',
  product_format public.product_format,
  condition public.product_condition not null default 'not_applicable',
  price numeric(12,2),
  currency char(3) not null default 'BRL',
  is_price_negotiable boolean not null default false,
  accepted_payment_methods text[] not null default array['pix']::text[],
  city text,
  state text,
  country text not null default 'BR',
  status public.listing_status not null default 'draft',
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint listings_title_length check (char_length(title) between 5 and 100),
  constraint listings_description_length check (char_length(description) between 20 and 10000),
  constraint listings_price_nonnegative check (price is null or price >= 0),
  constraint listings_kind_format check (
    (kind = 'product' and product_format is not null and condition in ('new','used'))
    or (kind = 'service' and product_format is null and condition = 'not_applicable')
  ),
  constraint listings_payment_methods check (
    accepted_payment_methods <@ array['bitcoin','pix','bank_transfer','cash','other']::text[]
  ),
  unique (seller_id, slug)
);

create table public.listing_images (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings(id) on delete cascade,
  seller_id uuid not null references public.profiles(id) on delete cascade,
  storage_path text not null unique,
  alt_text text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table public.favorites (
  user_id uuid not null references public.profiles(id) on delete cascade,
  listing_id uuid not null references public.listings(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, listing_id)
);

create table public.listing_reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  listing_id uuid not null references public.listings(id) on delete cascade,
  reason text not null,
  details text,
  status text not null default 'open' check (status in ('open','reviewing','resolved','dismissed')),
  created_at timestamptz not null default now(),
  constraint listing_reports_reason_length check (char_length(reason) between 3 and 80)
);

create index listings_public_search_idx on public.listings (status, category_id, kind, created_at desc);
create index listings_price_idx on public.listings (price) where status = 'published';
create index listings_location_idx on public.listings (country, state, city) where status = 'published';
create index listing_images_listing_sort_idx on public.listing_images (listing_id, sort_order);
create index favorites_listing_idx on public.favorites (listing_id);

create function public.set_updated_at()
returns trigger language plpgsql set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_set_updated_at before update on public.profiles
for each row execute function public.set_updated_at();
create trigger listings_set_updated_at before update on public.listings
for each row execute function public.set_updated_at();

create function public.enforce_listing_limit()
returns trigger language plpgsql security invoker set search_path = ''
as $$
declare active_count integer;
begin
  if new.status = 'published' then
    perform pg_advisory_xact_lock(hashtextextended(new.seller_id::text, 0));
    select count(*) into active_count from public.listings
    where seller_id = new.seller_id and status = 'published' and id <> new.id;
    if active_count >= 5 then
      raise exception 'A seller can have up to five active listings.'
        using errcode = 'check_violation';
    end if;
    if new.published_at is null then new.published_at = now(); end if;
  end if;
  return new;
end;
$$;

create trigger listings_enforce_limit
before insert or update of status, seller_id on public.listings
for each row execute function public.enforce_listing_limit();

create function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(nullif(trim(new.raw_user_meta_data ->> 'display_name'), ''), 'Goldanki seller'));
  return new;
end;
$$;

revoke all on function public.handle_new_user() from public, anon, authenticated;
create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.listings enable row level security;
alter table public.listing_images enable row level security;
alter table public.favorites enable row level security;
alter table public.listing_reports enable row level security;

create policy "Public profiles are viewable" on public.profiles
for select to anon, authenticated using (true);
create policy "Users can update their own profile" on public.profiles
for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

create policy "Active categories are public" on public.categories
for select to anon, authenticated using (is_active = true);

create policy "Published listings and own listings are viewable" on public.listings
for select to anon, authenticated using (status = 'published' or (select auth.uid()) = seller_id);
create policy "Sellers can create their own listings" on public.listings
for insert to authenticated with check ((select auth.uid()) = seller_id);
create policy "Sellers can update their own listings" on public.listings
for update to authenticated using ((select auth.uid()) = seller_id) with check ((select auth.uid()) = seller_id);
create policy "Sellers can delete their own listings" on public.listings
for delete to authenticated using ((select auth.uid()) = seller_id);

create policy "Listing images follow listing visibility" on public.listing_images
for select to anon, authenticated using (
  exists (select 1 from public.listings l where l.id = listing_id
    and (l.status = 'published' or l.seller_id = (select auth.uid())))
);
create policy "Sellers can add their own listing images" on public.listing_images
for insert to authenticated with check (
  (select auth.uid()) = seller_id
  and exists (select 1 from public.listings l where l.id = listing_id and l.seller_id = (select auth.uid()))
);
create policy "Sellers can update their own listing images" on public.listing_images
for update to authenticated using ((select auth.uid()) = seller_id) with check (
  (select auth.uid()) = seller_id
  and exists (select 1 from public.listings l where l.id = listing_id and l.seller_id = (select auth.uid()))
);
create policy "Sellers can delete their own listing images" on public.listing_images
for delete to authenticated using ((select auth.uid()) = seller_id);

create policy "Users manage their own favorites" on public.favorites
for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create policy "Authenticated users can report listings" on public.listing_reports
for insert to authenticated with check ((select auth.uid()) = reporter_id);
create policy "Users can view their own reports" on public.listing_reports
for select to authenticated using ((select auth.uid()) = reporter_id);

grant select on public.categories, public.profiles, public.listings, public.listing_images to anon, authenticated;
grant insert, update, delete on public.listings, public.listing_images to authenticated;
grant update on public.profiles to authenticated;
grant select, insert, delete on public.favorites to authenticated;
grant select, insert on public.listing_reports to authenticated;

insert into public.categories (name, slug, sort_order) values
  ('Digital products', 'digital-products', 1),
  ('Physical goods', 'physical-goods', 2),
  ('Services', 'services', 3)
on conflict (slug) do nothing;
