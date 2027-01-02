-- Run this in your Supabase SQL Editor
-- NOTE: This is a simplified schema for personal use. For production, use Supabase Auth.

create table if not exists public.rrb_ntpc_state (
  id text primary key,
  user_id text not null default 'default',
  syllabus_progress jsonb not null default '{}'::jsonb,
  completed_topics text[] not null default '{}',
  incomplete_topics text[] not null default '{}',
  topic_youtube_urls jsonb not null default '{}'::jsonb,
  video_watch jsonb not null default '{}'::jsonb,
  daily_schedule jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.rrb_ntpc_state enable row level security;

-- Policy: Users can only read/write their own data
create policy "Users can manage their own state"
  on public.rrb_ntpc_state
  for all
  using (user_id = auth.uid() or user_id = 'default')
  with check (user_id = auth.uid() or user_id = 'default');

-- For now, allow service role access via API key
create policy "Service role can manage all states"
  on public.rrb_ntpc_state
  for all
  using (auth.role() = 'service_role')
  with check (auth.role() = 'service_role');

-- Users table (for custom auth - to be migrated to Supabase Auth in production)
create table if not exists public.rrb_ntpc_users (
  id serial primary key,
  email text unique not null,
  password_hash text not null,
  role text not null default 'ADMIN',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.rrb_ntpc_users enable row level security;

-- Allow service role to manage users
create policy "Service role can manage users"
  on public.rrb_ntpc_users
  for all
  using (auth.role() = 'service_role')
  with check (auth.role() = 'service_role');

-- Allow anon key to insert users (for initial setup)
create policy "Allow anon to insert users"
  on public.rrb_ntpc_users
  for insert
  with check (true);

-- Allow anon key to read users (for login verification)
create policy "Allow anon to read users"
  on public.rrb_ntpc_users
  for select
  using (true);

-- Allow anon key to update users (for password change)
create policy "Allow anon to update users"
  on public.rrb_ntpc_users
  for update
  using (true)
  with check (true);

-- Note: Password will be hashed by backend before insertion
-- Initial admin user should be created via backend API with hashed password
