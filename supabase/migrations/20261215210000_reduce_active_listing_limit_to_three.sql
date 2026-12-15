-- Reduce the active listing limit from five to three.
create or replace function public.enforce_listing_limit()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
declare
  active_count integer;
begin
  if new.status = 'published' then
    perform pg_advisory_xact_lock(hashtextextended(new.seller_id::text, 0));
    select count(*) into active_count
    from public.listings
    where seller_id = new.seller_id
      and status = 'published'
      and id <> new.id;

    if active_count >= 3 then
      raise exception 'A seller can have up to three active listings.'
        using errcode = 'check_violation';
    end if;

    if new.published_at is null then
      new.published_at = now();
    end if;
  end if;
  return new;
end;
$$;
