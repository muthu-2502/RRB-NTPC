import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = process.env.SUPABASE_URL || 'https://gtlrasqjaacufqafifeu.supabase.co';
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

async function runMigration() {
  console.log('Running migration: Add user ID column...');

  // Check if id column already exists
  const { data: columns, error: checkError } = await supabase
    .rpc('get_table_columns', { table_name: 'rrb_ntpc_users' });

  if (!checkError && columns && columns.find((c: any) => c.column_name === 'id')) {
    console.log('ID column already exists. Skipping migration.');
    return;
  }

  // Migration SQL using the SQL Editor approach
  const migrationSQL = `
    -- Step 1: Drop the primary key constraint on email
    ALTER TABLE public.rrb_ntpc_users DROP CONSTRAINT IF EXISTS rrb_ntpc_users_pkey;

    -- Step 2: Add unique constraint on email
    ALTER TABLE public.rrb_ntpc_users ADD CONSTRAINT rrb_ntpc_users_email_key UNIQUE (email);

    -- Step 3: Add serial ID column as primary key
    ALTER TABLE public.rrb_ntpc_users ADD COLUMN id serial PRIMARY KEY;
  `;

  console.log('Please run the following SQL in your Supabase SQL Editor:');
  console.log('---');
  console.log(migrationSQL);
  console.log('---');
  console.log('Or run: npx ts-node backend/run-migration-direct.ts');
}

runMigration().catch(console.error);
