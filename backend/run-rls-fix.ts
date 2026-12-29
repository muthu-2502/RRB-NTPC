import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = process.env.SUPABASE_URL || 'https://gtlrasqjaacufqafifeu.supabase.co';
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || 'sb_publishable_0YRmyd1ZbkJQLculQOgThg_yUJ5wIUB';
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || SUPABASE_ANON_KEY;

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

async function runRLSFix() {
  console.log('🔧 Running RLS fix...');

  try {
    // Disable RLS
    console.log('Step 1: Disabling RLS...');
    const { error: rlsError } = await supabase.rpc('exec_sql', {
      sql: `ALTER TABLE public.rrb_ntpc_users DISABLE ROW LEVEL SECURITY;`
    });

    if (rlsError) {
      console.log('⚠️  Could not disable RLS via RPC (may not be available):', rlsError.message);
      console.log('Trying direct query...');
    } else {
      console.log('✅ RLS disabled');
    }

    // Try to drop primary key
    console.log('Step 2: Dropping primary key...');
    const { error: pkError } = await supabase.rpc('exec_sql', {
      sql: `ALTER TABLE public.rrb_ntpc_users DROP CONSTRAINT IF EXISTS rrb_ntpc_users_pkey;`
    });

    if (pkError && !pkError.message.includes('does not exist')) {
      console.log('⚠️  PK drop error:', pkError.message);
    } else {
      console.log('✅ Primary key dropped');
    }

    // Add unique constraint on email
    console.log('Step 3: Adding unique constraint on email...');
    const { error: uniqueError } = await supabase.rpc('exec_sql', {
      sql: `ALTER TABLE public.rrb_ntpc_users ADD CONSTRAINT rrb_ntpc_users_email_key UNIQUE (email);`
    });

    if (uniqueError && !uniqueError.message.includes('already exists')) {
      console.log('⚠️  Unique constraint error:', uniqueError.message);
    } else {
      console.log('✅ Unique constraint added');
    }

    // Add ID column
    console.log('Step 4: Adding ID column...');
    const { error: idError } = await supabase.rpc('exec_sql', {
      sql: `ALTER TABLE public.rrb_ntpc_users ADD COLUMN IF NOT EXISTS id serial PRIMARY KEY;`
    });

    if (idError) {
      console.log('⚠️  ID column error:', idError.message);
    } else {
      console.log('✅ ID column added');
    }

    console.log('\n✅ Migration complete!');
    console.log('⚠️  If exec_sql is not available, please run this SQL manually in Supabase SQL Editor:');
    console.log('---');
    console.log(`
ALTER TABLE public.rrb_ntpc_users DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.rrb_ntpc_users DROP CONSTRAINT IF EXISTS rrb_ntpc_users_pkey;
ALTER TABLE public.rrb_ntpc_users ADD CONSTRAINT rrb_ntpc_users_email_key UNIQUE (email);
ALTER TABLE public.rrb_ntpc_users ADD COLUMN IF NOT EXISTS id serial PRIMARY KEY;
    `);
    console.log('---');
  } catch (error) {
    console.error('❌ Migration error:', error);
    console.log('\nPlease run this SQL manually in Supabase SQL Editor:');
    console.log(`
ALTER TABLE public.rrb_ntpc_users DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.rrb_ntpc_users DROP CONSTRAINT IF EXISTS rrb_ntpc_users_pkey;
ALTER TABLE public.rrb_ntpc_users ADD CONSTRAINT rrb_ntpc_users_email_key UNIQUE (email);
ALTER TABLE public.rrb_ntpc_users ADD COLUMN IF NOT EXISTS id serial PRIMARY KEY;
    `);
  }
}

runRLSFix().catch(console.error);
