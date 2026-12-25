-- DayToDay — Supabase SQL Schema
-- Run this script in your Supabase project's SQL Editor.

create table if not exists public.meals (
  id text primary key,
  user_id uuid references auth.users(id) on delete cascade default auth.uid(),
  date text not null,         -- YYYY-MM-DD
  time text not null,         -- HH:mm
  food text not null,
  amount text not null,
  category text not null default 'אחר',
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.workouts (
  id text primary key,
  user_id uuid references auth.users(id) on delete cascade default auth.uid(),
  date text not null,         -- YYYY-MM-DD
  time text,                  -- HH:mm
  type text not null,         -- 'gym' | 'run' | 'other'
  duration_minutes integer not null,
  duration_seconds integer,
  meaning text not null default '',
  gym_split text,             -- 'Push' | 'Pull' | 'Legs' | 'Upper' | 'Lower' | 'Full Body' | 'אחר'
  exercises jsonb,
  distance_km numeric(6,2),
  pace_min_per_km numeric(6,2),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.favorite_meals (
  id text primary key,
  user_id uuid references auth.users(id) on delete cascade default auth.uid(),
  food text not null,
  amount text not null,
  category text not null default 'אחר',
  created_at timestamptz not null default now()
);

create table if not exists public.daily_checkins (
  date text not null,
  user_id uuid references auth.users(id) on delete cascade default auth.uid(),
  energy smallint not null check (energy between 1 and 5),
  updated_at timestamptz not null default now(),
  primary key (user_id, date)
);

-- Safe migrations if tables already exist
alter table public.workouts add column if not exists time text;
alter table public.workouts add column if not exists duration_seconds integer;
alter table public.workouts add column if not exists exercises jsonb;

alter table public.meals enable row level security;
alter table public.workouts enable row level security;
alter table public.favorite_meals enable row level security;
alter table public.daily_checkins enable row level security;

drop policy if exists "Users manage own meals" on public.meals;
create policy "Users manage own meals" on public.meals
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "Users manage own workouts" on public.workouts;
create policy "Users manage own workouts" on public.workouts
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "Users manage own favorite meals" on public.favorite_meals;
create policy "Users manage own favorite meals" on public.favorite_meals
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "Users manage own daily checkins" on public.daily_checkins;
create policy "Users manage own daily checkins" on public.daily_checkins
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create index if not exists idx_meals_user_date on public.meals (user_id, date);
create index if not exists idx_workouts_user_date on public.workouts (user_id, date);
