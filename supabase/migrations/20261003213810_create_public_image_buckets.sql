-- Public image delivery; only authenticated administrators can change objects.
insert into storage.buckets (id, name, public)
values
  ('profile-images', 'profile-images', true),
  ('brand-assets', 'brand-assets', true);

create policy "agency_images_public_read"
on storage.objects for select to anon, authenticated
using (bucket_id in ('profile-images', 'brand-assets'));

create policy "agency_images_authenticated_insert"
on storage.objects for insert to authenticated
with check (bucket_id in ('profile-images', 'brand-assets'));

create policy "agency_images_authenticated_update"
on storage.objects for update to authenticated
using (bucket_id in ('profile-images', 'brand-assets'))
with check (bucket_id in ('profile-images', 'brand-assets'));

create policy "agency_images_authenticated_delete"
on storage.objects for delete to authenticated
using (bucket_id in ('profile-images', 'brand-assets'));
