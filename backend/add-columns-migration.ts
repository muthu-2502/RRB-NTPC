import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';

dotenv.config();

const SUPABASE_URL = process.env.SUPABASE_URL || 'https://gtlrasqjaacufqafifeu.supabase.co';
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

async function migrate() {
  console.log('Migrating existing progress data to new columns...');

  // Fetch all states
  const { data: states, error: fetchError } = await supabase
    .from('rrb_ntpc_state')
    .select('*');

  if (fetchError) {
    console.error('Error fetching states:', fetchError);
    return;
  }

  console.log(`Found ${states?.length || 0} states to migrate`);

  for (const state of states || []) {
    const progress = state.syllabus_progress || {};
    const completed = Object.entries(progress)
      .filter(([_, done]) => done)
      .map(([key, _]) => key);
    const incomplete = Object.entries(progress)
      .filter(([_, done]) => !done)
      .map(([key, _]) => key);

    console.log(`State ${state.id}: ${completed.length} completed, ${incomplete.length} incomplete`);

    const { error: updateError } = await supabase
      .from('rrb_ntpc_state')
      .update({
        completed_topics: completed,
        incomplete_topics: incomplete
      })
      .eq('id', state.id);

    if (updateError) {
      console.error(`Error updating state ${state.id}:`, updateError.message);
    } else {
      console.log(`✓ Migrated state ${state.id}`);
    }
  }

  console.log('\nMigration complete!');
  console.log('NOTE: Please run the SQL migration in Supabase SQL Editor to add the columns:');
  console.log('ALTER TABLE public.rrb_ntpc_state ADD COLUMN IF NOT EXISTS completed_topics text[] NOT NULL default \'{}\';');
  console.log('ALTER TABLE public.rrb_ntpc_state ADD COLUMN IF NOT EXISTS incomplete_topics text[] NOT NULL default \'{}\';');
}

migrate().catch(console.error);

