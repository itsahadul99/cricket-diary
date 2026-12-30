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
-- Players + squads (added 2026-12-30)
create table if not exists players (
  id uuid primary key default gen_random_uuid(),
  name text not null, team text not null, role text,
  is_captain boolean default false, is_keeper boolean default false,
  unique(name, team)
);
create table if not exists match_players (
  match_slug text not null, player_id uuid references players(id) on delete cascade,
  team text not null, primary key(match_slug, player_id)
);
alter table matches add column if not exists slug text unique;
alter table matches add column if not exists status text default 'Upcoming';
alter table players enable row level security;
drop policy if exists "players public read" on players;
create policy "players public read" on players for select using (true);
alter table match_players enable row level security;
drop policy if exists "match players public read" on match_players;
create policy "match players public read" on match_players for select using (true);
alter table lists enable row level security;
drop policy if exists "lists public read" on lists;
create policy "lists public read" on lists for select using (is_public);
drop policy if exists "users manage own lists" on lists;
create policy "users manage own lists" on lists for all using (auth.uid()=user_id) with check (auth.uid()=user_id);
alter table badges enable row level security;
drop policy if exists "badges public read" on badges;
create policy "badges public read" on badges for select using (true);
insert into badges(slug,name,description) values
 ('first-rating','First Rating','Logged your first match'),
 ('five-match-fan','Five-Match Fan','Logged five matches'),
 ('season-regular','Season Regular','Logged ten matches'),
 ('ground-hopper','Ground Hopper','Diary spans three grounds'),
 ('five-star-witness','Five-Star Witness','Gave a match five stars')
on conflict (slug) do nothing;

-- Seed squads verified 2026-12-30. Run after schema.sql in Supabase SQL editor.
insert into players(name,team,role,is_captain,is_keeper) values ('Pat Cummins','Australia','Bowler',true,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Scott Boland','Australia','Bowler',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Alex Carey','Australia','Wicketkeeper',false,true) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Jack Clayton','Australia','Batter',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Brendan Doggett','Australia','Bowler',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Cameron Green','Australia','All-rounder',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Josh Hazlewood','Australia','Bowler',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Travis Head','Australia','Batter',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Josh Inglis','Australia','Wicketkeeper',false,true) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Todd Murphy','Australia','Bowler',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Michael Neser','Australia','All-rounder',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Matthew Renshaw','Australia','Batter',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Steve Smith','Australia','Batter',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Mitch Swepson','Australia','Bowler',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Jake Weatherald','Australia','Batter',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Tom Latham','New Zealand','Batter',true,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Tom Blundell','New Zealand','Wicketkeeper',false,true) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Devon Conway','New Zealand','Batter',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Jacob Duffy','New Zealand','Bowler',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Matt Fisher','New Zealand','Bowler',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Dean Foxcroft','New Zealand','All-rounder',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Matt Henry','New Zealand','Bowler',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Kyle Jamieson','New Zealand','All-rounder',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Daryl Mitchell','New Zealand','All-rounder',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Henry Nicholls','New Zealand','Batter',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Glenn Phillips','New Zealand','All-rounder',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Michael Rae','New Zealand','Bowler',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Rachin Ravindra','New Zealand','All-rounder',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Mitchell Santner','New Zealand','All-rounder',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Nathan Smith','New Zealand','All-rounder',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Will Young','New Zealand','Batter',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Shreyas Iyer','India','Batter',true,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Virat Kohli','India','Batter',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Rohit Sharma','India','Batter',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Ishan Kishan','India','Wicketkeeper',false,true) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Ruturaj Gaikwad','India','Batter',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Tilak Varma','India','Batter',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Kumar Kushagra','India','Wicketkeeper',false,true) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Axar Patel','India','All-rounder',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Naman Dhir','India','All-rounder',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Nitish Kumar Reddy','India','All-rounder',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Prasidh Krishna','India','Bowler',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Arshdeep Singh','India','Bowler',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Mohammed Siraj','India','Bowler',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Gurnoor Brar','India','Bowler',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Kuldeep Yadav','India','Bowler',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Harsh Dubey','India','All-rounder',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Anshul Kamboj','India','All-rounder',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Sikandar Raza','Zimbabwe','All-rounder',true,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Brian Bennett','Zimbabwe','All-rounder',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Ryan Burl','Zimbabwe','All-rounder',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Ben Curran','Zimbabwe','Batter',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Brad Evans','Zimbabwe','All-rounder',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Innocent Kaia','Zimbabwe','Batter',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Wessly Madhevere','Zimbabwe','All-rounder',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Tadiwanashe Marumani','Zimbabwe','Wicketkeeper',false,true) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Wellington Masakadza','Zimbabwe','Bowler',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Ernest Masuku','Zimbabwe','Bowler',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Blessing Muzarabani','Zimbabwe','Bowler',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Antum Naqvi','Zimbabwe','All-rounder',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Newman Nyamhuri','Zimbabwe','Bowler',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Brendan Taylor','Zimbabwe','Wicketkeeper',false,true) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Tafadzwa Tsiga','Zimbabwe','Wicketkeeper',false,true) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Temba Bavuma','South Africa','Batter',true,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Corbin Bosch','South Africa','All-rounder',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Matthew Breetzke','South Africa','Batter',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Quinton de Kock','South Africa','Wicketkeeper',false,true) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Tony de Zorzi','South Africa','Batter',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Bjorn Fortuin','South Africa','Bowler',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Marco Jansen','South Africa','All-rounder',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Keshav Maharaj','South Africa','Bowler',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Aiden Markram','South Africa','All-rounder',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('David Miller','South Africa','Batter',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Lungi Ngidi','South Africa','Bowler',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Anrich Nortje','South Africa','Bowler',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Kagiso Rabada','South Africa','Bowler',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Ryan Rickelton','South Africa','Wicketkeeper',false,true) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Tristan Stubbs','South Africa','Batter',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Harry Brook','England','Batter',true,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Jofra Archer','England','Bowler',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Gus Atkinson','England','Bowler',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Sonny Baker','England','Bowler',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Tom Banton','England','Wicketkeeper',false,true) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Brydon Carse','England','All-rounder',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('James Coles','England','All-rounder',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Jordan Cox','England','Wicketkeeper',false,true) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Henry Crocombe','England','Bowler',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Sam Curran','England','All-rounder',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Liam Dawson','England','All-rounder',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Ben Duckett','England','Batter',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Eddie Jack','England','Bowler',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Dan Lawrence','England','Batter',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Jamie Overton','England','All-rounder',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Adil Rashid','England','Bowler',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Joe Root','England','Batter',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Naavya Sharma','England','Bowler',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Matt Short','Adelaide Strikers','All-rounder',true,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Lachie Bangs','Adelaide Strikers','All-rounder',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Alex Carey','Adelaide Strikers','Wicketkeeper',false,true) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Mark Chapman','Adelaide Strikers','Batter',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Mackenzie Harvey','Adelaide Strikers','Batter',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Thomas Kelly','Adelaide Strikers','Batter',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Nathan McAndrew','Adelaide Strikers','Bowler',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Harry Nielsen','Adelaide Strikers','Wicketkeeper',false,true) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Mitch Perry','Adelaide Strikers','Bowler',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Lloyd Pope','Adelaide Strikers','Bowler',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Haris Rauf','Adelaide Strikers','Bowler',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Jason Sangha','Adelaide Strikers','Batter',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Liam Scott','Adelaide Strikers','All-rounder',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Harjas Singh','Adelaide Strikers','Batter',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Ben Stokes','Adelaide Strikers','All-rounder',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Tom Straker','Adelaide Strikers','Bowler',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Henry Thornton','Adelaide Strikers','Bowler',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Jerrssis Wadia','Adelaide Strikers','All-rounder',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Connor Carroll','Adelaide Strikers','Batter',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Peter Siddle','Melbourne Stars','Bowler',true,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Finn Allen','Melbourne Stars','Batter',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Austin Anlezark','Melbourne Stars','Bowler',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Liam Blackford','Melbourne Stars','Wicketkeeper',false,true) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Hilton Cartwright','Melbourne Stars','All-rounder',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Sam Harper','Melbourne Stars','Wicketkeeper',false,true) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Liam Hatcher','Melbourne Stars','Bowler',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Campbell Kellaway','Melbourne Stars','Batter',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Blake Macdonald','Melbourne Stars','Batter',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Glenn Maxwell','Melbourne Stars','All-rounder',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Todd Murphy','Melbourne Stars','Bowler',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Craig Overton','Melbourne Stars','Bowler',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Jamie Overton','Melbourne Stars','All-rounder',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Tom Rogers','Melbourne Stars','Batter',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Mark Steketee','Melbourne Stars','Bowler',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Marcus Stoinis','Melbourne Stars','All-rounder',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Mitch Swepson','Melbourne Stars','Bowler',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Tom Whitney','Melbourne Stars','Bowler',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Mac Wright','Melbourne Stars','Batter',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Matthew Spoors','Melbourne Stars','All-rounder',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Paul Walter','Melbourne Stars','All-rounder',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Hamish McKenzie','Melbourne Stars','Bowler',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Will Sutherland','Melbourne Renegades','All-rounder',true,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Michael Archer','Melbourne Renegades','Bowler',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Jonny Bairstow','Melbourne Renegades','Wicketkeeper',false,true) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Jason Behrendorff','Melbourne Renegades','Bowler',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Michael Bracewell','Melbourne Renegades','All-rounder',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Josh Brown','Melbourne Renegades','Batter',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Harry Dixon','Melbourne Renegades','Batter',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Brendan Doggett','Melbourne Renegades','Bowler',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Sam Elliott','Melbourne Renegades','Bowler',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Jake Fraser-McGurk','Melbourne Renegades','Batter',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Matt Hennig','Melbourne Renegades','Bowler',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Caleb Jewell','Melbourne Renegades','Batter',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Chris Lynn','Melbourne Renegades','Batter',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Ben Manenti','Melbourne Renegades','All-rounder',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Ollie Peake','Melbourne Renegades','Batter',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Mustafizur Rahman','Melbourne Renegades','Bowler',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Tom Rogers','Melbourne Renegades','Bowler',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Callum Stow','Melbourne Renegades','Bowler',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Jack Edwards','Sydney Sixers','All-rounder',true,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Sean Abbott','Sydney Sixers','All-rounder',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Jafer Chohan','Sydney Sixers','Bowler',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Joel Davies','Sydney Sixers','All-rounder',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Ollie Davies','Sydney Sixers','Batter',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Ben Dwarshuis','Sydney Sixers','Bowler',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Bryce Jackson','Sydney Sixers','Bowler',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Chris Jordan','Sydney Sixers','All-rounder',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Hayden Kerr','Sydney Sixers','All-rounder',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Riley Kingsell','Sydney Sixers','Batter',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Fergus O''Neill','Sydney Sixers','Bowler',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Josh Philippe','Sydney Sixers','Wicketkeeper',false,true) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Corey Rocchiccioli','Sydney Sixers','Bowler',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Jake Scott','Sydney Sixers','All-rounder',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Tim Seifert','Sydney Sixers','Wicketkeeper',false,true) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Lachlan Shaw','Sydney Sixers','Batter',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Jordan Silk','Sydney Sixers','Batter',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Steve Smith','Sydney Sixers','Batter',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Nathan McSweeney','Brisbane Heat','All-rounder',true,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Tom Balkin','Brisbane Heat','Bowler',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Xavier Bartlett','Brisbane Heat','Bowler',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Max Bryant','Brisbane Heat','Batter',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Tom Curran','Brisbane Heat','All-rounder',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Lachlan Hearne','Brisbane Heat','Batter',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Spencer Johnson','Brisbane Heat','Bowler',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Usman Khawaja','Brisbane Heat','Batter',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Matt Kuhnemann','Brisbane Heat','Bowler',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Marnus Labuschagne','Brisbane Heat','Batter',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Michael Neser','Brisbane Heat','All-rounder',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Oli Patterson','Brisbane Heat','Bowler',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Jimmy Peirson','Brisbane Heat','Wicketkeeper',false,true) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Matthew Renshaw','Brisbane Heat','Batter',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Tim Robinson','Brisbane Heat','Batter',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Callum Vidler','Brisbane Heat','Bowler',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Hugh Weibgen','Brisbane Heat','Batter',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Jack Wildermuth','Brisbane Heat','All-rounder',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Bevon Jacobs','Brisbane Heat','Batter',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Gurinder Sandhu','Brisbane Heat','Bowler',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Nathan Ellis','Hobart Hurricanes','Bowler',true,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Marcus Bean','Hobart Hurricanes','Bowler',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Iain Carlisle','Hobart Hurricanes','Bowler',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Nikhil Chaudhary','Hobart Hurricanes','All-rounder',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Tim David','Hobart Hurricanes','Batter',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Cameron Gannon','Hobart Hurricanes','Bowler',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Nick Hobson','Hobart Hurricanes','Batter',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Shai Hope','Hobart Hurricanes','Wicketkeeper',false,true) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Rishad Hossain','Hobart Hurricanes','Bowler',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Ben McDermott','Hobart Hurricanes','Wicketkeeper',false,true) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Riley Meredith','Hobart Hurricanes','Bowler',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Mitch Owen','Hobart Hurricanes','All-rounder',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Will Prestwidge','Hobart Hurricanes','Bowler',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Billy Stanlake','Hobart Hurricanes','Bowler',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Tim Ward','Hobart Hurricanes','Batter',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Jake Weatherald','Hobart Hurricanes','Batter',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Beau Webster','Hobart Hurricanes','All-rounder',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Adam Zampa','Hobart Hurricanes','Bowler',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('David Warner','Sydney Thunder','Batter',true,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Wes Agar','Sydney Thunder','Bowler',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Cameron Bancroft','Sydney Thunder','Batter',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('James Bazley','Sydney Thunder','All-rounder',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Sam Billings','Sydney Thunder','Wicketkeeper',false,true) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Trent Boult','Sydney Thunder','Bowler',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Hugo Burdon','Sydney Thunder','Batter',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Lockie Ferguson','Sydney Thunder','Bowler',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Matthew Gilkes','Sydney Thunder','Wicketkeeper',false,true) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Chris Green','Sydney Thunder','All-rounder',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Ryan Hadley','Sydney Thunder','Bowler',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Harry Hoekstra','Sydney Thunder','Bowler',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Sam Konstas','Sydney Thunder','Batter',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Nic Maddinson','Sydney Thunder','Batter',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Aidan O''Connor','Sydney Thunder','All-rounder',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Will Salzmann','Sydney Thunder','All-rounder',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Daniel Sams','Sydney Thunder','All-rounder',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Tanveer Sangha','Sydney Thunder','Bowler',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Tom Andrews','Sydney Thunder','All-rounder',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Ashton Turner','Perth Scorchers','Batter',true,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Ashton Agar','Perth Scorchers','All-rounder',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Mahli Beardman','Perth Scorchers','Bowler',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Cooper Connolly','Perth Scorchers','All-rounder',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Brody Couch','Perth Scorchers','Bowler',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Zak Crawley','Perth Scorchers','Batter',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Joel Curtis','Perth Scorchers','Wicketkeeper',false,true) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Aneurin Donald','Perth Scorchers','Wicketkeeper',false,true) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Albert Esterhuysen','Perth Scorchers','Bowler',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Sam Fanning','Perth Scorchers','Batter',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Aaron Hardie','Perth Scorchers','All-rounder',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Calvin Harrison','Perth Scorchers','Bowler',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Will Malajczuk','Perth Scorchers','All-rounder',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Mitch Marsh','Perth Scorchers','All-rounder',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Lance Morris','Perth Scorchers','Bowler',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Joel Paris','Perth Scorchers','Bowler',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Jhye Richardson','Perth Scorchers','Bowler',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
insert into players(name,team,role,is_captain,is_keeper) values ('Corey Wasley','Perth Scorchers','Batter',false,false) on conflict (name,team) do update set role=excluded.role,is_captain=excluded.is_captain,is_keeper=excluded.is_keeper;
