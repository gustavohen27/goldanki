-- Match listing type fields to the selected active marketplace category.
create or replace function public.enforce_active_listing_category()
returns trigger
language plpgsql
security invoker
set search_path = pg_catalog
as $$
declare
  category_slug text;
begin
  select c.slug into category_slug
  from public.categories c
  where c.id = new.category_id
    and c.is_active;

  if category_slug is null then
    raise exception 'Choose an active listing category.'
      using errcode = 'check_violation';
  end if;

  if category_slug = 'services' then
    if new.kind::text <> 'service'
       or new.product_format is not null
       or new.condition::text <> 'not_applicable' then
      raise exception 'Service listings must use the service format.'
        using errcode = 'check_violation';
    end if;
  elsif category_slug = 'digital-products' then
    if new.kind::text <> 'product'
       or new.product_format::text <> 'digital'
       or new.condition::text <> 'new' then
      raise exception 'Digital product listings must use the digital product format.'
        using errcode = 'check_violation';
    end if;
  elsif category_slug = 'physical-goods' then
    if new.kind::text <> 'product'
       or new.product_format::text <> 'physical'
       or new.condition::text not in ('new', 'used') then
      raise exception 'Physical goods listings must use the physical product format.'
        using errcode = 'check_violation';
    end if;
  else
    raise exception 'This listing category is not supported.'
      using errcode = 'check_violation';
  end if;

  return new;
end;
$$;

drop trigger if exists listings_require_active_category on public.listings;
create trigger listings_require_active_category
before insert or update of category_id, kind, product_format, condition
on public.listings
for each row execute function public.enforce_active_listing_category();
