-- Single row of site-wide contact details shown in the footer, editable by the admin.
create table public.site_settings (
  id uuid primary key default gen_random_uuid(),
  singleton boolean not null default true unique check (singleton),
  address text check (address is null or char_length(address) <= 200),
  email text check (email is null or (char_length(email) <= 254 and email ~ '^[^\s@]+@[^\s@]+\.[^\s@]+$')),
  phone text check (phone is null or (char_length(phone) <= 40 and phone ~ '^[+()0-9 .-]+$'))
);

alter table public.site_settings enable row level security;
revoke all on table public.site_settings from public, anon, authenticated;
grant select on table public.site_settings to anon, authenticated;
grant insert, update on table public.site_settings to authenticated;

create policy "site_settings_select" on public.site_settings for select to anon, authenticated using (true);
create policy "site_settings_admin_insert" on public.site_settings for insert to authenticated
  with check ((select public.is_agency_admin()));
create policy "site_settings_admin_update" on public.site_settings for update to authenticated
  using ((select public.is_agency_admin())) with check ((select public.is_agency_admin()));

alter publication supabase_realtime add table public.site_settings;

insert into public.site_settings (address, email, phone)
values ('Lagos, Nigeria', 'saintkaysports@gmail.com', '+234 800 000 0000');
