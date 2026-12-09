alter table public.people add column gallery_photos jsonb not null default '[]'::jsonb;
alter table public.people add column contract_option text;
alter table public.person_club_history add column sort_order integer not null default 0;
alter table public.accomplishments add column sort_order integer not null default 0;
alter table public.founder add column singleton boolean not null default true check (singleton);
create unique index founder_singleton_idx on public.founder(singleton);

-- One transaction prevents partial saves when a nested row fails validation.
create function public.save_agency_person(p_id uuid, p_person jsonb, p_history jsonb default null, p_accomplishments jsonb default null)
returns uuid language plpgsql security invoker set search_path = '' as $$
declare
  saved public.people;
  next_row public.people;
  item jsonb;
  ordinal bigint;
begin
  if p_id is not null then
    select * into saved from public.people where id = p_id for update;
    if not found then raise exception 'Person not found'; end if;
  end if;
  select * into next_row from jsonb_populate_record(null::public.people,
    coalesce(to_jsonb(saved), jsonb_build_object('id', gen_random_uuid(), 'status', 'active', 'stats', '[]'::jsonb, 'gallery_photos', '[]'::jsonb, 'created_at', now(), 'updated_at', now())) || p_person);
  if p_id is null then
    insert into public.people(id, sport_id, role, full_name, gender, nationality_id, date_of_birth, position, photo_url, banner_url, bio, current_club_id, status, market_value, record, stats, gallery_photos, contract_option) values(next_row.id, next_row.sport_id, next_row.role, next_row.full_name, next_row.gender, next_row.nationality_id, next_row.date_of_birth, next_row.position, next_row.photo_url, next_row.banner_url, next_row.bio, next_row.current_club_id, next_row.status, next_row.market_value, next_row.record, next_row.stats, next_row.gallery_photos, next_row.contract_option) returning * into saved;
  else
    update public.people set sport_id = next_row.sport_id, role = next_row.role, full_name = next_row.full_name, gender = next_row.gender, nationality_id = next_row.nationality_id, date_of_birth = next_row.date_of_birth, position = next_row.position, photo_url = next_row.photo_url, banner_url = next_row.banner_url, bio = next_row.bio, current_club_id = next_row.current_club_id, status = next_row.status, market_value = next_row.market_value, record = next_row.record, stats = next_row.stats, gallery_photos = next_row.gallery_photos, contract_option = next_row.contract_option where id = p_id returning * into saved;
  end if;
  if p_history is not null then
    delete from public.person_club_history where person_id = saved.id;
    for item, ordinal in select value, ordinality from jsonb_array_elements(p_history) with ordinality loop
      insert into public.person_club_history(person_id, club_id, start_date, end_date, sort_order)
      values(saved.id, (item->>'clubId')::uuid, nullif(item->>'startDate','')::date, nullif(item->>'endDate','')::date, ordinal::int);
    end loop;
  end if;
  if p_accomplishments is not null then
    delete from public.accomplishments where person_id = saved.id;
    for item, ordinal in select value, ordinality from jsonb_array_elements(p_accomplishments) with ordinality loop
      insert into public.accomplishments(person_id, title, description, year, sort_order)
      values(saved.id, item->>'title', item->>'description', (item->>'year')::int, ordinal::int);
    end loop;
  end if;
  return saved.id;
end;
$$;
revoke all on function public.save_agency_person(uuid,jsonb,jsonb,jsonb) from public, anon;
grant execute on function public.save_agency_person(uuid,jsonb,jsonb,jsonb) to authenticated, service_role;

do $$
declare t text;
begin
  foreach t in array array['sports','nationalities','leagues','clubs','people','person_club_history','accomplishments','founder','applications'] loop
    if not exists(select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = t) then
      execute format('alter publication supabase_realtime add table public.%I', t);
    end if;
  end loop;
end;
$$;

insert into public.sports(name,slug,has_club,position_label)
values ('Football','football',true,'Position'), ('Basketball','basketball',true,'Position'), ('Boxing','boxing',false,'Weight Class')
on conflict(slug) do nothing;
insert into public.founder(name,title,photo_url,bio,credentials) values ('Adeyemi Kayode','Founder & Chief Executive Officer','/images/founder.jpg','Adeyemi Kayode founded Saint Kay to bring professional standards to athlete representation — not just in football, but across every sport the agency now serves. His credentials aren''t decorative: they''re the infrastructure behind every contract, every move, and every career decision Saint Kay is involved in.

He is a certified member of the Professional Football Scouts Association and of Sports Management Worldwide, and holds FIFA Football Agent registration (FIFA ID: 14EI5RE) — the license that puts contract negotiation and player representation on a verified, regulated footing rather than an informal handshake.

Under his direction, Saint Kay develops, manages, and showcases footballers, basketballers, boxers, and coaches, with one standard applied across all of them: genuine preparation, not hype, and a long-term view of what a career actually needs.','["Certified Member, Professional Football Scouts Association","Certified Member, Sports Management Worldwide","FIFA Football Agent — License ID 14EI5RE"]'::jsonb) on conflict(singleton) do nothing;
