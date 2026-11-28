-- Run this once in your Supabase project's SQL Editor.
create table if not exists public.settings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  date date,
  venue text,
  wind numeric,
  wind_direction text,
  mast_rake text,
  rig_tension text,
  shroud text,
  spreader_length text,
  spreader_angle text,
  mast_chocks text,
  cunningham text,
  outhaul text,
  kicker text,
  jib_halyard text,
  jib_sheet text,
  jib_car text,
  main_sheet text,
  notes text
);

alter table public.settings enable row level security;

drop policy if exists "Users can view their own settings" on public.settings;
create policy "Users can view their own settings"
on public.settings for select
using (auth.uid() = user_id);

drop policy if exists "Users can add their own settings" on public.settings;
create policy "Users can add their own settings"
on public.settings for insert
with check (auth.uid() = user_id);

drop policy if exists "Users can update their own settings" on public.settings;
create policy "Users can update their own settings"
on public.settings for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "Users can delete their own settings" on public.settings;
create policy "Users can delete their own settings"
on public.settings for delete
using (auth.uid() = user_id);
