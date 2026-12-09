create table public.sports (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  has_club boolean not null default true,
  position_label text not null default 'Position'
);

create table public.nationalities (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  flag_image_url text
);

create table public.leagues (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  logo_image_url text
);

create table public.clubs (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  logo_image_url text,
  country text,
  league_id uuid references public.leagues(id) on delete set null
);

create table public.people (
  id uuid primary key default gen_random_uuid(),
  sport_id uuid not null references public.sports(id),
  role text not null check (role in ('player', 'coach')),
  full_name text not null,
  gender text not null check (gender in ('male', 'female')),
  nationality_id uuid references public.nationalities(id),
  date_of_birth date,
  position text,
  photo_url text,
  banner_url text,
  bio text,
  current_club_id uuid references public.clubs(id) on delete set null,
  status text not null default 'active' check (status in ('active', 'former')),
  market_value numeric,
  record text,
  stats jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.person_club_history (
  id uuid primary key default gen_random_uuid(),
  person_id uuid not null references public.people(id) on delete cascade,
  club_id uuid not null references public.clubs(id),
  start_date date,
  end_date date
);

create table public.accomplishments (
  id uuid primary key default gen_random_uuid(),
  person_id uuid not null references public.people(id) on delete cascade,
  title text not null,
  description text,
  year int
);

create table public.applications (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text not null,
  phone text,
  date_of_birth date,
  gender text check (gender in ('male', 'female')),
  position text,
  nationality text,
  current_club text,
  highlight_video_url text,
  message text,
  status text not null default 'new'
    check (status in ('new', 'reviewed', 'shortlisted', 'rejected')),
  submitted_at timestamptz not null default now()
);

create table public.founder (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  title text,
  photo_url text,
  bio text,
  credentials jsonb not null default '[]'::jsonb
);

-- Index referencing columns for joins and foreign-key delete checks.
create index clubs_league_id_idx on public.clubs (league_id);
create index people_sport_id_idx on public.people (sport_id);
create index people_nationality_id_idx on public.people (nationality_id);
create index people_current_club_id_idx on public.people (current_club_id);
create index person_club_history_person_id_idx on public.person_club_history (person_id);
create index person_club_history_club_id_idx on public.person_club_history (club_id);
create index accomplishments_person_id_idx on public.accomplishments (person_id);

create function public.set_people_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger people_updated_at
before update on public.people
for each row execute function public.set_people_updated_at();

-- Deny access immediately, including between this and the policy migration.
alter table public.sports enable row level security;
revoke all on table public.sports from public, anon, authenticated;
alter table public.nationalities enable row level security;
revoke all on table public.nationalities from public, anon, authenticated;
alter table public.leagues enable row level security;
revoke all on table public.leagues from public, anon, authenticated;
alter table public.clubs enable row level security;
revoke all on table public.clubs from public, anon, authenticated;
alter table public.people enable row level security;
revoke all on table public.people from public, anon, authenticated;
alter table public.person_club_history enable row level security;
revoke all on table public.person_club_history from public, anon, authenticated;
alter table public.accomplishments enable row level security;
revoke all on table public.accomplishments from public, anon, authenticated;
alter table public.founder enable row level security;
revoke all on table public.founder from public, anon, authenticated;
alter table public.applications enable row level security;
revoke all on table public.applications from public, anon, authenticated;
