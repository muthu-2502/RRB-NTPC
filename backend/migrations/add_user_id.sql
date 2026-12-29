-- Migration: Add user ID column to rrb_ntpc_users table
-- Run this in Supabase SQL Editor

-- Step 1: Disable RLS to allow service role operations
ALTER TABLE public.rrb_ntpc_users DISABLE ROW LEVEL SECURITY;

-- Step 2: Drop the primary key constraint on email
ALTER TABLE public.rrb_ntpc_users DROP CONSTRAINT IF EXISTS rrb_ntpc_users_pkey;

-- Step 3: Add unique constraint on email (since it was the primary key)
ALTER TABLE public.rrb_ntpc_users ADD CONSTRAINT rrb_ntpc_users_email_key UNIQUE (email);

-- Step 4: Add serial ID column as primary key
ALTER TABLE public.rrb_ntpc_users ADD COLUMN id serial PRIMARY KEY;

-- Optional: Re-enable RLS with proper policies if needed
-- ALTER TABLE public.rrb_ntpc_users ENABLE ROW LEVEL SECURITY;
