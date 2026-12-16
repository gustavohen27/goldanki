-- Keep listing content and categories consistent even for direct Data API writes.
alter table public.listings
  add constraint listings_title_trimmed
  check (title = btrim(title)),
  add constraint listings_description_trimmed
  check (description = btrim(description)),
  add constraint listings_payment_methods_count
  check (cardinality(accepted_payment_methods) between 1 and 5);

create or replace function public.enforce_active_listing_category()
returns trigger
language plpgsql
security invoker
set search_path = pg_catalog
as $$
begin
  if not exists (
    select 1
    from public.categories c
    where c.id = new.category_id
      and c.is_active
  ) then
    raise exception 'Choose an active listing category.'
      using errcode = 'check_violation';
  end if;
  return new;
end;
$$;

revoke all on function public.enforce_active_listing_category() from public, anon, authenticated;
drop trigger if exists listings_require_active_category on public.listings;
create trigger listings_require_active_category
before insert or update of category_id on public.listings
for each row execute function public.enforce_active_listing_category();
