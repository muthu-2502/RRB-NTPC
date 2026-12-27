import { Injectable } from '@nestjs/common';

const SUPABASE_URL = 'https://gtlrasqjaacufqafifeu.supabase.co';
const SUPABASE_KEY = 'sb_publishable_0YRmyd1ZbkJQLculQOgThg_yUJ5wIUB';
const ROW_ID = 'default';

@Injectable()
export class StudyService {
  async getState() {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/rrb_ntpc_state?id=eq.${ROW_ID}&select=*`, {
      headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` },
    });
    const rows = await res.json();
    return rows?.[0] || { id: ROW_ID, syllabus_progress: {}, video_watch: {}, daily_schedule: [] };
  }

  async saveState(body: { syllabus_progress: any; video_watch: any; daily_schedule: any[] }) {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/rrb_ntpc_state`, {
      method: 'POST',
      headers: {
        apikey: SUPABASE_KEY,
        Authorization: `Bearer ${SUPABASE_KEY}`,
        'Content-Type': 'application/json',
        Prefer: 'resolution=merge-duplicates',
      },
      body: JSON.stringify({
        id: ROW_ID,
        syllabus_progress: body.syllabus_progress || {},
        video_watch: body.video_watch || {},
        daily_schedule: body.daily_schedule || [],
        updated_at: new Date().toISOString(),
      }),
    });
    return { ok: res.ok };
  }

  async login(email: string, password: string) {
    const cleanEmail = (email || '').trim().toLowerCase();
    const res = await fetch(`${SUPABASE_URL}/rest/v1/rrb_ntpc_users?email=eq.${encodeURIComponent(cleanEmail)}&select=*`, {
      headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` },
    });
    const rows = await res.json();
    const user = rows?.[0];
    if (user) {
      if (user.password !== password) return { ok: false, error: 'Incorrect password' };
      return { ok: true, email: user.email, role: user.role };
    }
    if (cleanEmail === 'muthukrishna99647@gmail.com' && password === '960070') {
      return { ok: true, email: cleanEmail, role: 'ADMIN' };
    }
    return { ok: false, error: 'Unauthorized email' };
  }

  async changePassword(email: string, oldPassword: string, newPassword: string) {
    const check = await this.login(email, oldPassword);
    if (!check.ok) return { ok: false, error: check.error };
    const res = await fetch(`${SUPABASE_URL}/rest/v1/rrb_ntpc_users`, {
      method: 'POST',
      headers: {
        apikey: SUPABASE_KEY,
        Authorization: `Bearer ${SUPABASE_KEY}`,
        'Content-Type': 'application/json',
        Prefer: 'resolution=merge-duplicates',
      },
      body: JSON.stringify({
        email: email.trim().toLowerCase(),
        password: newPassword,
        role: 'ADMIN',
        updated_at: new Date().toISOString(),
      }),
    });
    return { ok: res.ok };
  }
}
