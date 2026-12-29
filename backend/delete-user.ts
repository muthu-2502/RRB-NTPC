import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://gtlrasqjaacufqafifeu.supabase.co';
const SUPABASE_SERVICE_ROLE_KEY = 'sb_publishable_0YRmyd1ZbkJQLculQOgThg_yUJ5wIUB';

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

async function deleteUser() {
  const emailToDelete = 'muthukrishna99647@gmail.com';

  console.log(`Deleting user: ${emailToDelete}`);

  const { data, error } = await supabase
    .from('rrb_ntpc_users')
    .delete()
    .eq('email', emailToDelete.toLowerCase())
    .select();

  if (error) {
    console.error('Error deleting user:', error);
    process.exit(1);
  }

  console.log('User deleted successfully:', data);
  console.log(`Deleted email: ${emailToDelete}`);
  process.exit(0);
}

deleteUser();
