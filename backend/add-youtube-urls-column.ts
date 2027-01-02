import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';

dotenv.config();

const SUPABASE_URL = process.env.SUPABASE_URL || 'https://gtlrasqjaacufqafifeu.supabase.co';
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

async function migrate() {
  console.log('Adding topic_youtube_urls column...');

  const { error } = await supabase
    .from('rrb_ntpc_state')
    .update({ topic_youtube_urls: {} })
    .is('topic_youtube_urls', null);

  if (error) {
    console.log('Column might already exist or error:', error.message);
  } else {
    console.log('✓ topic_youtube_urls column ready');
  }

  console.log('\nMigration complete!');
  console.log('NOTE: If column doesn\'t exist, run this in Supabase SQL Editor:');
  console.log('ALTER TABLE public.rrb_ntpc_state ADD COLUMN IF NOT EXISTS topic_youtube_urls jsonb NOT NULL default \'{}\';');
}

migrate().catch(console.error);
