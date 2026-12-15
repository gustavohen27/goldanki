grant update (category_id, title, description, kind, product_format, condition, price, currency, is_price_negotiable, accepted_payment_methods, city, state, country, updated_at) on public.listings to authenticated;

create or replace function public.prevent_moderator_listing_content_edits()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if (select auth.uid()) is distinct from old.seller_id
     and (select private.is_listing_moderator()) then
    if new.category_id is distinct from old.category_id
      or new.title is distinct from old.title
      or new.description is distinct from old.description
      or new.kind is distinct from old.kind
      or new.product_format is distinct from old.product_format
      or new.condition is distinct from old.condition
      or new.price is distinct from old.price
      or new.currency is distinct from old.currency
      or new.is_price_negotiable is distinct from old.is_price_negotiable
      or new.accepted_payment_methods is distinct from old.accepted_payment_methods
      or new.city is distinct from old.city
      or new.state is distinct from old.state
      or new.country is distinct from old.country
      or new.seller_id is distinct from old.seller_id
      or new.slug is distinct from old.slug then
      raise exception 'Moderators may only update listing status.';
    end if;
  end if;
  return new;
end;
$$;

revoke all on function public.prevent_moderator_listing_content_edits() from public, anon, authenticated;

create trigger prevent_moderator_listing_content_edits
before update on public.listings
for each row execute function public.prevent_moderator_listing_content_edits();
