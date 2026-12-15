alter table public.profiles
add column if not exists banner_path text;

comment on column public.profiles.banner_path is
'Public storage object path for the seller profile banner.';