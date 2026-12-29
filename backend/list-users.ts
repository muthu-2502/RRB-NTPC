import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://gtlrasqjaacufqafifeu.supabase.co';
const SUPABASE_SERVICE_ROLE_KEY = 'sb_publishable_0YRmyd1ZbkJQLculQOgThg_yUJ5wIUB';

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

async function listUsers() {
  const { data, error } = await supabase
    .from('rrb_ntpc_users')
    .select('email, role, created_at');

  if (error) {
    console.error('Error fetching users:', error);
    process.exit(1);
  }

  console.log('Current users in database:');
  console.table(data);
  process.exit(0);
}

listUsers();
