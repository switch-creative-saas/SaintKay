-- Auth signup is a separate project setting. This prevents any other signed-in
-- account from inheriting the single administrator's write access.
create function public.is_agency_admin() returns boolean
language sql stable security invoker set search_path = ''
as $$ select lower((select auth.jwt()) ->> 'email') = 'fredrick.akojuru@miva.edu.ng' $$;
revoke all on function public.is_agency_admin() from public, anon;
grant execute on function public.is_agency_admin() to authenticated, service_role;

create policy "sports_single_admin_insert" on public.sports as restrictive for insert to authenticated
with check ((select public.is_agency_admin()));

create policy "sports_single_admin_update" on public.sports as restrictive for update to authenticated
using ((select public.is_agency_admin()))
with check ((select public.is_agency_admin()));

create policy "sports_single_admin_delete" on public.sports as restrictive for delete to authenticated
using ((select public.is_agency_admin()))
;

create policy "nationalities_single_admin_insert" on public.nationalities as restrictive for insert to authenticated
with check ((select public.is_agency_admin()));

create policy "nationalities_single_admin_update" on public.nationalities as restrictive for update to authenticated
using ((select public.is_agency_admin()))
with check ((select public.is_agency_admin()));

create policy "nationalities_single_admin_delete" on public.nationalities as restrictive for delete to authenticated
using ((select public.is_agency_admin()))
;

create policy "leagues_single_admin_insert" on public.leagues as restrictive for insert to authenticated
with check ((select public.is_agency_admin()));

create policy "leagues_single_admin_update" on public.leagues as restrictive for update to authenticated
using ((select public.is_agency_admin()))
with check ((select public.is_agency_admin()));

create policy "leagues_single_admin_delete" on public.leagues as restrictive for delete to authenticated
using ((select public.is_agency_admin()))
;

create policy "clubs_single_admin_insert" on public.clubs as restrictive for insert to authenticated
with check ((select public.is_agency_admin()));

create policy "clubs_single_admin_update" on public.clubs as restrictive for update to authenticated
using ((select public.is_agency_admin()))
with check ((select public.is_agency_admin()));

create policy "clubs_single_admin_delete" on public.clubs as restrictive for delete to authenticated
using ((select public.is_agency_admin()))
;

create policy "people_single_admin_insert" on public.people as restrictive for insert to authenticated
with check ((select public.is_agency_admin()));

create policy "people_single_admin_update" on public.people as restrictive for update to authenticated
using ((select public.is_agency_admin()))
with check ((select public.is_agency_admin()));

create policy "people_single_admin_delete" on public.people as restrictive for delete to authenticated
using ((select public.is_agency_admin()))
;

create policy "person_club_history_single_admin_insert" on public.person_club_history as restrictive for insert to authenticated
with check ((select public.is_agency_admin()));

create policy "person_club_history_single_admin_update" on public.person_club_history as restrictive for update to authenticated
using ((select public.is_agency_admin()))
with check ((select public.is_agency_admin()));

create policy "person_club_history_single_admin_delete" on public.person_club_history as restrictive for delete to authenticated
using ((select public.is_agency_admin()))
;

create policy "accomplishments_single_admin_insert" on public.accomplishments as restrictive for insert to authenticated
with check ((select public.is_agency_admin()));

create policy "accomplishments_single_admin_update" on public.accomplishments as restrictive for update to authenticated
using ((select public.is_agency_admin()))
with check ((select public.is_agency_admin()));

create policy "accomplishments_single_admin_delete" on public.accomplishments as restrictive for delete to authenticated
using ((select public.is_agency_admin()))
;

create policy "founder_single_admin_insert" on public.founder as restrictive for insert to authenticated
with check ((select public.is_agency_admin()));

create policy "founder_single_admin_update" on public.founder as restrictive for update to authenticated
using ((select public.is_agency_admin()))
with check ((select public.is_agency_admin()));

create policy "founder_single_admin_delete" on public.founder as restrictive for delete to authenticated
using ((select public.is_agency_admin()))
;

create policy "applications_single_admin_select" on public.applications as restrictive for select to authenticated
using ((select public.is_agency_admin()))
;

create policy "applications_single_admin_update" on public.applications as restrictive for update to authenticated
using ((select public.is_agency_admin()))
with check ((select public.is_agency_admin()));

create policy "applications_single_admin_delete" on public.applications as restrictive for delete to authenticated
using ((select public.is_agency_admin()))
;

create policy "agency_storage_single_admin_insert" on storage.objects as restrictive for insert to authenticated
with check ((bucket_id not in ('profile-images','brand-assets') or (select public.is_agency_admin())));

create policy "agency_storage_single_admin_update" on storage.objects as restrictive for update to authenticated
using ((bucket_id not in ('profile-images','brand-assets') or (select public.is_agency_admin())))
with check ((bucket_id not in ('profile-images','brand-assets') or (select public.is_agency_admin())));

create policy "agency_storage_single_admin_delete" on storage.objects as restrictive for delete to authenticated
using ((bucket_id not in ('profile-images','brand-assets') or (select public.is_agency_admin())))
;

alter table public.people add constraint people_photo_url_no_data_url check (photo_url is null or photo_url !~* '^data:');

alter table public.people add constraint people_banner_url_no_data_url check (banner_url is null or banner_url !~* '^data:');

alter table public.founder add constraint founder_photo_url_no_data_url check (photo_url is null or photo_url !~* '^data:');

alter table public.nationalities add constraint nationalities_flag_image_url_no_data_url check (flag_image_url is null or flag_image_url !~* '^data:');

alter table public.clubs add constraint clubs_logo_image_url_no_data_url check (logo_image_url is null or logo_image_url !~* '^data:');

alter table public.leagues add constraint leagues_logo_image_url_no_data_url check (logo_image_url is null or logo_image_url !~* '^data:');

create function public.agency_gallery_urls_valid(urls jsonb) returns boolean
language sql immutable security invoker set search_path = ''
as $$ select not exists(select 1 from jsonb_array_elements_text(urls) as entry(value) where value ~* '^data:') $$;
alter table public.people add constraint people_gallery_no_data_urls check (jsonb_typeof(gallery_photos) = 'array' and public.agency_gallery_urls_valid(gallery_photos));
