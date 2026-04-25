-- Stores one row per completed set.
-- "user_name" is the local profile label (Alex/Sam/Jordan) since this
-- app uses shared-device profiles rather than Supabase auth.

create table if not exists public.workout_logs (
  id uuid primary key default gen_random_uuid(),
  user_name text not null,
  exercise_name text not null,
  weight numeric not null,
  reps integer not null,
  logged_at timestamptz not null default now(),
  logged_date date not null default (now() at time zone 'utc')::date
);

create index if not exists workout_logs_user_date_idx
  on public.workout_logs (user_name, logged_date desc);

create index if not exists workout_logs_user_exercise_idx
  on public.workout_logs (user_name, exercise_name, logged_at desc);

-- Shared-device app with no Supabase auth: allow public read/write.
alter table public.workout_logs enable row level security;

drop policy if exists "workout_logs_public_select" on public.workout_logs;
drop policy if exists "workout_logs_public_insert" on public.workout_logs;

create policy "workout_logs_public_select"
  on public.workout_logs for select
  using (true);

create policy "workout_logs_public_insert"
  on public.workout_logs for insert
  with check (true);
