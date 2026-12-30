-- Cricket Diary schema (Supabase Postgres). Run in Supabase SQL editor.
create table if not exists waitlist (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  country text, favourite_format text, premium_interest boolean default false,
  utm_source text, created_at timestamptz default now()
);
create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null, display_name text, country text,
  created_at timestamptz default now()
);
create table if not exists grounds (
  id uuid primary key default gen_random_uuid(),
  name text not null, city text, country text, unique(name, city)
);
create table if not exists matches (
  id uuid primary key default gen_random_uuid(),
  title text not null, format text check (format in ('Test','ODI','T20I','T20 League','Other')),
  competition text, team_a text not null, team_b text not null,
  ground_id uuid references grounds(id), starts_at timestamptz, result text,
  created_at timestamptz default now()
);
create table if not exists ratings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  match_id uuid references matches(id) on delete cascade,
  match_slug text not null,
  stars numeric(2,1) check (stars >= 0.5 and stars <= 5),
  player_of_my_match text, watched_how text, review text,
  created_at timestamptz default now(), unique(user_id, match_slug)
);
create table if not exists lists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  title text not null, is_public boolean default true, created_at timestamptz default now()
);
create table if not exists list_items (
  list_id uuid references lists(id) on delete cascade,
  match_id uuid references matches(id) on delete cascade,
  position int, primary key(list_id, match_id)
);
create table if not exists badges (
  id uuid primary key default gen_random_uuid(), slug text unique not null, name text not null, description text
);
create table if not exists user_badges (
  user_id uuid references profiles(id) on delete cascade,
  badge_id uuid references badges(id) on delete cascade,
  earned_at timestamptz default now(), primary key(user_id, badge_id)
);
create table if not exists streaks (
  user_id uuid primary key references profiles(id) on delete cascade,
  current_streak int default 0, longest_streak int default 0, last_logged_date date
);
alter table waitlist enable row level security;
drop policy if exists "anyone can join waitlist" on waitlist;
create policy "anyone can join waitlist" on waitlist for insert with check (true);
alter table ratings enable row level security;
drop policy if exists "ratings are public read" on ratings;
create policy "ratings are public read" on ratings for select using (true);
drop policy if exists "users manage own ratings" on ratings;
create policy "users manage own ratings" on ratings for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

alter table profiles enable row level security;
drop policy if exists "profiles public read" on profiles;
create policy "profiles public read" on profiles for select using (true);
drop policy if exists "users manage own profile" on profiles;
create policy "users manage own profile" on profiles for all using (auth.uid()=id) with check (auth.uid()=id);
alter table matches enable row level security;
drop policy if exists "matches public read" on matches;
create policy "matches public read" on matches for select using (true);
