import * as bcrypt from 'bcrypt';
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://gtlrasqjaacufqafifeu.supabase.co';
const SUPABASE_SERVICE_ROLE_KEY = 'sb_publishable_0YRmyd1ZbkJQLculQOgThg_yUJ5wIUB'; // Use service role key from .env

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

async function createUser() {
  const email = 'muthu@admin.com';
  const password = 'Ayikw@02';
  const role = 'ADMIN';

  // Hash password
  const hashedPassword = await bcrypt.hash(password, 10);
  console.log('Password hashed successfully');

  // Insert user
  const { data, error } = await supabase
    .from('rrb_ntpc_users')
    .insert({
      email: email.toLowerCase(),
      password_hash: hashedPassword,
      role: role,
    })
    .select();

  if (error) {
    console.error('Error creating user:', error);
    process.exit(1);
  }

  console.log('User created successfully:', data);
  console.log(`Email: ${email}`);
  console.log(`Password: ${password}`);
  console.log(`Role: ${role}`);
  process.exit(0);
}

createUser();
