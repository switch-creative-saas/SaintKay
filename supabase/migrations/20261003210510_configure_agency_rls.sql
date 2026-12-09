-- All authenticated accounts are administrators under the single-admin model.
-- Public signup (including anonymous sign-in) must remain disabled.
grant usage on schema public to anon, authenticated;

alter table public.sports enable row level security;
revoke all on table public.sports from public, anon, authenticated;
grant select, insert, update, delete on table public.sports to authenticated;
grant select on table public.sports to anon;

create policy "sports_select" on public.sports
  for select to anon, authenticated using (true);
create policy "sports_insert" on public.sports
  for insert to authenticated with check (true);
create policy "sports_update" on public.sports
  for update to authenticated using (true) with check (true);
create policy "sports_delete" on public.sports
  for delete to authenticated using (true);

alter table public.nationalities enable row level security;
revoke all on table public.nationalities from public, anon, authenticated;
grant select, insert, update, delete on table public.nationalities to authenticated;
grant select on table public.nationalities to anon;

create policy "nationalities_select" on public.nationalities
  for select to anon, authenticated using (true);
create policy "nationalities_insert" on public.nationalities
  for insert to authenticated with check (true);
create policy "nationalities_update" on public.nationalities
  for update to authenticated using (true) with check (true);
create policy "nationalities_delete" on public.nationalities
  for delete to authenticated using (true);

alter table public.leagues enable row level security;
revoke all on table public.leagues from public, anon, authenticated;
grant select, insert, update, delete on table public.leagues to authenticated;
grant select on table public.leagues to anon;

create policy "leagues_select" on public.leagues
  for select to anon, authenticated using (true);
create policy "leagues_insert" on public.leagues
  for insert to authenticated with check (true);
create policy "leagues_update" on public.leagues
  for update to authenticated using (true) with check (true);
create policy "leagues_delete" on public.leagues
  for delete to authenticated using (true);

alter table public.clubs enable row level security;
revoke all on table public.clubs from public, anon, authenticated;
grant select, insert, update, delete on table public.clubs to authenticated;
grant select on table public.clubs to anon;

create policy "clubs_select" on public.clubs
  for select to anon, authenticated using (true);
create policy "clubs_insert" on public.clubs
  for insert to authenticated with check (true);
create policy "clubs_update" on public.clubs
  for update to authenticated using (true) with check (true);
create policy "clubs_delete" on public.clubs
  for delete to authenticated using (true);

alter table public.people enable row level security;
revoke all on table public.people from public, anon, authenticated;
grant select, insert, update, delete on table public.people to authenticated;
grant select on table public.people to anon;

create policy "people_select" on public.people
  for select to anon, authenticated using (true);
create policy "people_insert" on public.people
  for insert to authenticated with check (true);
create policy "people_update" on public.people
  for update to authenticated using (true) with check (true);
create policy "people_delete" on public.people
  for delete to authenticated using (true);

alter table public.person_club_history enable row level security;
revoke all on table public.person_club_history from public, anon, authenticated;
grant select, insert, update, delete on table public.person_club_history to authenticated;
grant select on table public.person_club_history to anon;

create policy "person_club_history_select" on public.person_club_history
  for select to anon, authenticated using (true);
create policy "person_club_history_insert" on public.person_club_history
  for insert to authenticated with check (true);
create policy "person_club_history_update" on public.person_club_history
  for update to authenticated using (true) with check (true);
create policy "person_club_history_delete" on public.person_club_history
  for delete to authenticated using (true);

alter table public.accomplishments enable row level security;
revoke all on table public.accomplishments from public, anon, authenticated;
grant select, insert, update, delete on table public.accomplishments to authenticated;
grant select on table public.accomplishments to anon;

create policy "accomplishments_select" on public.accomplishments
  for select to anon, authenticated using (true);
create policy "accomplishments_insert" on public.accomplishments
  for insert to authenticated with check (true);
create policy "accomplishments_update" on public.accomplishments
  for update to authenticated using (true) with check (true);
create policy "accomplishments_delete" on public.accomplishments
  for delete to authenticated using (true);

alter table public.founder enable row level security;
revoke all on table public.founder from public, anon, authenticated;
grant select, insert, update, delete on table public.founder to authenticated;
grant select on table public.founder to anon;

create policy "founder_select" on public.founder
  for select to anon, authenticated using (true);
create policy "founder_insert" on public.founder
  for insert to authenticated with check (true);
create policy "founder_update" on public.founder
  for update to authenticated using (true) with check (true);
create policy "founder_delete" on public.founder
  for delete to authenticated using (true);

alter table public.applications enable row level security;
revoke all on table public.applications from public, anon, authenticated;
grant select, insert, update, delete on table public.applications to authenticated;
grant insert on table public.applications to anon;

create policy "applications_select" on public.applications
  for select to authenticated using (true);
create policy "applications_insert" on public.applications
  for insert to anon, authenticated with check (true);
create policy "applications_update" on public.applications
  for update to authenticated using (true) with check (true);
create policy "applications_delete" on public.applications
  for delete to authenticated using (true);
