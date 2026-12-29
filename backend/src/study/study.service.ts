import { Injectable } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = process.env.SUPABASE_URL || 'https://gtlrasqjaacufqafifeu.supabase.co';
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || 'sb_publishable_0YRmyd1ZbkJQLculQOgThg_yUJ5wIUB';
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
const SALT_ROUNDS = 10;

// Create Supabase client with service role for admin operations
const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY || SUPABASE_ANON_KEY);

@Injectable()
export class StudyService {
  async getState(userEmail?: string) {
    const rowId = userEmail ? userEmail.trim().toLowerCase() : 'default';
    const { data, error } = await supabase
      .from('rrb_ntpc_state')
      .select('*')
      .eq('id', rowId)
      .single();

    if (error) {
      return { id: rowId, syllabus_progress: {}, video_watch: {}, daily_schedule: [] };
    }
    return data || { id: rowId, syllabus_progress: {}, video_watch: {}, daily_schedule: [] };
  }

  async saveState(body: { syllabus_progress: any; video_watch: any; daily_schedule: any[] }, userEmail?: string) {
    const rowId = userEmail ? userEmail.trim().toLowerCase() : 'default';
    const { error } = await supabase
      .from('rrb_ntpc_state')
      .upsert({
        id: rowId,
        syllabus_progress: body.syllabus_progress || {},
        video_watch: body.video_watch || {},
        daily_schedule: body.daily_schedule || [],
        updated_at: new Date().toISOString(),
      });

    return { ok: !error };
  }

  async login(email: string, password: string) {
    const cleanEmail = (email || '').trim().toLowerCase();

    // Check if user exists
    const { data: users, error: userError } = await supabase
      .from('rrb_ntpc_users')
      .select('*')
      .eq('email', cleanEmail)
      .single();

    if (users) {
      // Verify password hash
      const passwordMatch = await bcrypt.compare(password, users.password_hash);
      if (!passwordMatch) return { ok: false, error: 'Incorrect password' };
      return { ok: true, email: users.email, role: users.role };
    }

    // If no users exist, allow first-time setup (create admin)
    const { count } = await supabase
      .from('rrb_ntpc_users')
      .select('*', { count: 'exact', head: true });

    if (count === 0) {
      // First-time setup: create admin user
      const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
      const { error: createError } = await supabase
        .from('rrb_ntpc_users')
        .insert({
          email: cleanEmail,
          password_hash: hashedPassword,
          role: 'ADMIN',
        });

      if (!createError) {
        return { ok: true, email: cleanEmail, role: 'ADMIN', message: 'First-time admin created' };
      }
      return { ok: false, error: 'Failed to create admin user' };
    }

    return { ok: false, error: 'Unauthorized email - user not found' };
  }

  async changePassword(email: string, oldPassword: string, newPassword: string) {
    const check = await this.login(email, oldPassword);
    if (!check.ok) return { ok: false, error: check.error };

    const cleanEmail = email.trim().toLowerCase();
    const hashedPassword = await bcrypt.hash(newPassword, SALT_ROUNDS);

    const { data, error } = await supabase
      .from('rrb_ntpc_users')
      .update({
        password_hash: hashedPassword,
        updated_at: new Date().toISOString(),
      })
      .eq('email', cleanEmail)
      .select();

    if (error) {
      return { ok: false, error: error.message };
    }

    if (!data || data.length === 0) {
      return { ok: false, error: 'No user found to update' };
    }

    return { ok: true, user: data[0] };
  }

  async createUser(email: string, password: string, role: string = 'ADMIN') {
    const cleanEmail = (email || '').trim().toLowerCase();
    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

    const { data, error } = await supabase
      .from('rrb_ntpc_users')
      .insert({
        email: cleanEmail,
        password_hash: hashedPassword,
        role: role,
      })
      .select()
      .single();

    if (error) {
      return { ok: false, error: error.message };
    }

    return { ok: true, user: data };
  }

  async deleteUser(email: string) {
    const cleanEmail = email.trim().toLowerCase();

    // First check if user exists
    const { data: existingUser, error: checkError } = await supabase
      .from('rrb_ntpc_users')
      .select('email, role')
      .eq('email', cleanEmail)
      .single();

    if (checkError || !existingUser) {
      return { ok: false, error: 'User not found' };
    }

    // Check if this is the last admin
    if (existingUser.role === 'ADMIN') {
      const { count } = await supabase
        .from('rrb_ntpc_users')
        .select('*', { count: 'exact', head: true })
        .eq('role', 'ADMIN');

      if (count && count <= 1) {
        return { ok: false, error: 'Cannot delete the last admin user' };
      }
    }

    // Delete the user using service role (bypasses RLS)
    const { error: deleteError } = await supabase
      .from('rrb_ntpc_users')
      .delete()
      .eq('email', cleanEmail);

    if (deleteError) {
      return { ok: false, error: deleteError.message };
    }

    // Verify deletion
    const { data: verifyData } = await supabase
      .from('rrb_ntpc_users')
      .select('email')
      .eq('email', cleanEmail);

    if (verifyData && verifyData.length > 0) {
      return { ok: false, error: 'User still exists after deletion attempt - RLS may be blocking delete. Run: ALTER TABLE public.rrb_ntpc_users DISABLE ROW LEVEL SECURITY;' };
    }

    return { ok: true, deleted: { email: cleanEmail } };
  }

  async listUsers() {
    // Try selecting extended RBAC/profile columns first
    const { data, error } = await supabase
      .from('rrb_ntpc_users')
      .select('id, email, role, created_at, full_name, permissions, allowed_tabs');

    if (error && error.message.includes('does not exist')) {
      // Fallback: select core columns if migration hasn't run
      const { data: dataFallback, error: errorFallback } = await supabase
        .from('rrb_ntpc_users')
        .select('id, email, role, created_at');

      if (errorFallback) {
        return { ok: false, error: errorFallback.message };
      }

      return { ok: true, users: dataFallback || [] };
    }

    if (error) {
      return { ok: false, error: error.message };
    }

    return { ok: true, users: data || [] };
  }

  async updateUserPassword(email: string, newPassword: string) {
    const cleanEmail = email.trim().toLowerCase();
    const hashedPassword = await bcrypt.hash(newPassword, SALT_ROUNDS);

    const { data, error } = await supabase
      .from('rrb_ntpc_users')
      .update({
        password_hash: hashedPassword,
        updated_at: new Date().toISOString(),
      })
      .eq('email', cleanEmail)
      .select();

    if (error) {
      return { ok: false, error: error.message };
    }

    if (!data || data.length === 0) {
      return { ok: false, error: 'No user found to update' };
    }

    return { ok: true, user: data[0] };
  }

  async updateUserRole(email: string, newRole: string) {
    const cleanEmail = email.trim().toLowerCase();

    const { data, error } = await supabase
      .from('rrb_ntpc_users')
      .update({
        role: newRole,
        updated_at: new Date().toISOString(),
      })
      .eq('email', cleanEmail)
      .select();

    if (error) {
      return { ok: false, error: error.message };
    }

    if (!data || data.length === 0) {
      return { ok: false, error: 'No user found to update' };
    }

    return { ok: true, user: data[0] };
  }

  async updateUserPermissions(
    email: string,
    permissions?: { read: boolean; write: boolean; edit: boolean; delete: boolean },
    allowed_tabs?: string[],
  ) {
    const cleanEmail = (email || '').trim().toLowerCase();
    const updates: Record<string, any> = { updated_at: new Date().toISOString() };
    if (permissions !== undefined) updates.permissions = permissions;
    if (allowed_tabs !== undefined) updates.allowed_tabs = allowed_tabs;

    const { data, error } = await supabase
      .from('rrb_ntpc_users')
      .update(updates)
      .eq('email', cleanEmail)
      .select();

    if (error) {
      return { ok: false, error: error.message };
    }

    if (!data || data.length === 0) {
      return { ok: false, error: 'No user found to update' };
    }

    return { ok: true, user: data[0] };
  }

  async updateProfile(email: string, full_name?: string) {
    const cleanEmail = (email || '').trim().toLowerCase();
    const updates: Record<string, any> = { updated_at: new Date().toISOString() };
    if (full_name !== undefined) updates.full_name = full_name.trim();

    const { data, error } = await supabase
      .from('rrb_ntpc_users')
      .update(updates)
      .eq('email', cleanEmail)
      .select();

    if (error) {
      return { ok: false, error: error.message };
    }

    if (!data || data.length === 0) {
      return { ok: false, error: 'No user found to update' };
    }

    return { ok: true, user: data[0] };
  }
}
