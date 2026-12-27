-- Run this in your Supabase SQL Editor
create table if not exists public.rrb_ntpc_state (
  id text primary key,
  syllabus_progress jsonb not null default '{}'::jsonb,
  video_watch jsonb not null default '{}'::jsonb,
  daily_schedule jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.rrb_ntpc_state enable row level security;

create policy "Allow public read/write for personal tracker"
  on public.rrb_ntpc_state
  for all
  using (true)
  with check (true);

create table if not exists public.rrb_ntpc_users (
  email text primary key,
  password text not null,
  role text not null default 'ADMIN',
  updated_at timestamptz not null default now()
);

alter table public.rrb_ntpc_users enable row level security;

create policy "Allow public read/write for personal users"
  on public.rrb_ntpc_users
  for all
  using (true)
  with check (true);

insert into public.rrb_ntpc_users (email, password, role)
values ('muthukrishna99647@gmail.com', '960070', 'ADMIN')
on conflict (email) do nothing;
