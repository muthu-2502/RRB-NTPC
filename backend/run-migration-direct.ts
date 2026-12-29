import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = process.env.SUPABASE_URL || 'https://gtlrasqjaacufqafifeu.supabase.co';
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || 'sb_publishable_0YRmyd1ZbkJQLculQOgThg_yUJ5wIUB';
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || SUPABASE_ANON_KEY;

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

async function runMigration() {
  console.log('Running migration: Add user ID column...');

  try {
    // Check if id column already exists
    const { data: existingData, error: checkError } = await supabase
      .from('rrb_ntpc_users')
      .select('id')
      .limit(1);

    if (!checkError && existingData) {
      console.log('✅ ID column already exists. Skipping migration.');
      return;
    }

    console.log('ID column does not exist. Running migration...');
    console.log('\n⚠️  Please run the following SQL in your Supabase SQL Editor:');
    console.log('---');
    console.log(`
-- Step 1: Disable RLS to allow service role operations
ALTER TABLE public.rrb_ntpc_users DISABLE ROW LEVEL SECURITY;

-- Step 2: Drop the primary key constraint on email
ALTER TABLE public.rrb_ntpc_users DROP CONSTRAINT IF EXISTS rrb_ntpc_users_pkey;

-- Step 3: Add unique constraint on email
ALTER TABLE public.rrb_ntpc_users ADD CONSTRAINT rrb_ntpc_users_email_key UNIQUE (email);

-- Step 4: Add serial ID column as primary key
ALTER TABLE public.rrb_ntpc_users ADD COLUMN id serial PRIMARY KEY;
    `);
    console.log('---');
    console.log('\n💡 Quick fix for delete issue: Just run this in Supabase SQL Editor:');
    console.log('ALTER TABLE public.rrb_ntpc_users DISABLE ROW LEVEL SECURITY;');
    console.log('\nAfter running the SQL, restart the backend to verify.');
  } catch (error) {
    console.error('Migration error:', error);
    console.log('\nPlease run this SQL manually in Supabase SQL Editor:');
    console.log(`
ALTER TABLE public.rrb_ntpc_users DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.rrb_ntpc_users DROP CONSTRAINT IF EXISTS rrb_ntpc_users_pkey;
ALTER TABLE public.rrb_ntpc_users ADD CONSTRAINT rrb_ntpc_users_email_key UNIQUE (email);
ALTER TABLE public.rrb_ntpc_users ADD COLUMN id serial PRIMARY KEY;
    `);
  }
}

runMigration().catch(console.error);
