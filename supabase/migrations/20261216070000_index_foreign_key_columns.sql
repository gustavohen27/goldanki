-- Cover foreign-key lookups and cascade operations with supporting indexes.
create index if not exists categories_parent_id_idx
  on public.categories (parent_id);

create index if not exists listing_images_seller_id_idx
  on public.listing_images (seller_id);

create index if not exists listing_reports_listing_id_idx
  on public.listing_reports (listing_id);

create index if not exists listings_category_id_idx
  on public.listings (category_id);

create index if not exists saved_listings_listing_id_idx
  on public.saved_listings (listing_id);
