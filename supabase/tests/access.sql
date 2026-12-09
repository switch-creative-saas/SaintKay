-- Run as the database owner using the plugin. All test records are rolled back.
begin;

do $$
declare
  sport uuid;
  person uuid;
begin
  insert into public.sports (name, slug)
    values ('Access verification', '__access_verify_' || gen_random_uuid()::text)
    returning id into sport;
  insert into public.people (sport_id, role, full_name, gender)
    values (sport, 'player', 'Access verification', 'male')
    returning id into person;
  perform set_config('test.sport_id', sport::text, true);
  perform set_config('test.person_id', person::text, true);
  perform set_config('test.application_id', gen_random_uuid()::text, true);
end;
$$;

set local role anon;
do $$
begin
  if not exists (
    select 1 from public.people where id = current_setting('test.person_id')::uuid
  ) then raise exception 'FAIL: anon cannot read people'; end if;

  begin
    insert into public.people (sport_id, role, full_name, gender)
      values (current_setting('test.sport_id')::uuid, 'player', 'Denied', 'male');
    raise exception 'FAIL: anon inserted a person';
  exception when insufficient_privilege then null;
  end;

  begin
    update public.people set full_name = 'Denied'
      where id = current_setting('test.person_id')::uuid;
    raise exception 'FAIL: anon has UPDATE access to people';
  exception when insufficient_privilege then null;
  end;

  begin
    delete from public.people where id = current_setting('test.person_id')::uuid;
    raise exception 'FAIL: anon has DELETE access to people';
  exception when insufficient_privilege then null;
  end;

  insert into public.applications (id, full_name, email)
    values (current_setting('test.application_id')::uuid,
      'Access verification', 'access-verification@example.invalid');

  begin
    perform count(*) from public.applications;
    raise exception 'FAIL: anon can read applications';
  exception when insufficient_privilege then null;
  end;

  begin
    update public.applications set status = 'reviewed'
      where id = current_setting('test.application_id')::uuid;
    raise exception 'FAIL: anon has UPDATE access to applications';
  exception when insufficient_privilege then null;
  end;

  begin
    delete from public.applications
      where id = current_setting('test.application_id')::uuid;
    raise exception 'FAIL: anon has DELETE access to applications';
  exception when insufficient_privilege then null;
  end;
end;
$$;

-- Simulate the designated administrator's verified claims for this SQL-level test.
-- This is not a substitute for testing a real Supabase Auth session.
select set_config('request.jwt.claims', '{"role":"authenticated","email":"fredrick.akojuru@miva.edu.ng"}', true);
set local role authenticated;
do $$
declare
  person uuid;
  application uuid;
  affected int;
begin
  if not exists (
    select 1 from public.people where id = current_setting('test.person_id')::uuid
  ) then raise exception 'FAIL: authenticated cannot read people'; end if;
  if not exists (
    select 1 from public.applications where id = current_setting('test.application_id')::uuid
  ) then raise exception 'FAIL: authenticated cannot read public submissions'; end if;

  insert into public.people (sport_id, role, full_name, gender, updated_at)
    values (current_setting('test.sport_id')::uuid, 'coach',
      'Authenticated verification', 'female', '2000-01-01')
    returning id into person;
  update public.people set full_name = 'Updated verification', updated_at = '2000-01-01'
    where id = person;
  get diagnostics affected = row_count;
  if affected <> 1 then raise exception 'FAIL: authenticated cannot update people'; end if;
  if not exists (
    select 1 from public.people where id = person and updated_at = now()
  ) then raise exception 'FAIL: updated_at trigger did not run'; end if;
  delete from public.people where id = person;
  get diagnostics affected = row_count;
  if affected <> 1 then raise exception 'FAIL: authenticated cannot delete people'; end if;

  insert into public.applications (full_name, email)
    values ('Authenticated verification', 'access-verification@example.invalid')
    returning id into application;
  update public.applications set status = 'reviewed' where id = application;
  get diagnostics affected = row_count;
  if affected <> 1 then raise exception 'FAIL: authenticated cannot update applications'; end if;
  delete from public.applications where id = application;
  get diagnostics affected = row_count;
  if affected <> 1 then raise exception 'FAIL: authenticated cannot delete applications'; end if;
end;
$$;

reset role;
select
  'PASS' as verification,
  'anon: people SELECT only; applications INSERT only' as anonymous_access,
  'authenticated: people and applications SELECT/INSERT/UPDATE/DELETE' as admin_access,
  'people.updated_at reset to now() on UPDATE' as trigger_check;
rollback;
