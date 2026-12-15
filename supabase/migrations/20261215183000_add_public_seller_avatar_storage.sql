insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('seller-avatars', 'seller-avatars', true, 2097152, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "Sellers can upload their own profile photos"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'seller-avatars'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

create policy "Sellers can read their own profile photo objects"
on storage.objects for select
to authenticated
using (
  bucket_id = 'seller-avatars'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

create policy "Sellers can update their own profile photos"
on storage.objects for update
to authenticated
using (
  bucket_id = 'seller-avatars'
  and (storage.foldername(name))[1] = (select auth.uid())::text
)
with check (
  bucket_id = 'seller-avatars'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

create policy "Sellers can delete their own profile photos"
on storage.objects for delete
to authenticated
using (
  bucket_id = 'seller-avatars'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);