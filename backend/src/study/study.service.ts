import { Injectable } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { createClient } from '@supabase/supabase-js';
import { Subject } from 'rxjs';

const SUPABASE_URL = process.env.SUPABASE_URL || 'https://gtlrasqjaacufqafifeu.supabase.co';
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || 'sb_publishable_0YRmyd1ZbkJQLculQOgThg_yUJ5wIUB';
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
const SALT_ROUNDS = 10;

// Create Supabase client with service role for admin operations
const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY || SUPABASE_ANON_KEY);

@Injectable()
export class StudyService {
  private dailyQuizCache: any[] = [];
  private lastQuizRefresh: string | null = null;
  private quizVersion = 1;
  private lastQuizDbUpdate: string = new Date().toISOString();
  private quizUpdates$ = new Subject<{ version: number; added: number; updatedAt: string }>();

  constructor() {
    this.scheduleDailyQuizRefresh();
  }

  private scheduleDailyQuizRefresh() {
    const now = new Date();
    const next2AM = new Date(now);
    next2AM.setHours(2, 0, 0, 0);
    if (next2AM <= now) {
      next2AM.setDate(next2AM.getDate() + 1);
    }
    const msUntil2AM = next2AM.getTime() - now.getTime();
    setTimeout(() => {
      this.refreshDailyQuiz();
      setInterval(() => this.refreshDailyQuiz(), 24 * 60 * 60 * 1000);
    }, msUntil2AM);
  }

  async refreshDailyQuiz() {
    try {
      const [gk, maths] = await Promise.all([
        this.getLiveQuiz('gk'),
        this.getLiveQuiz('maths'),
      ]);
      this.dailyQuizCache = [...(gk.questions || []), ...(maths.questions || [])];
      this.lastQuizRefresh = new Date().toISOString();
      console.log(`[Daily Quiz Cron 2:00 AM] Refreshed ${this.dailyQuizCache.length} questions at ${this.lastQuizRefresh}`);
    } catch (err: any) {
      console.error('[Daily Quiz Cron] Refresh failed:', err?.message);
    }
  }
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

  async saveState(body: { syllabus_progress: any; video_watch: any; daily_schedule: any[]; extra_state?: any }, userEmail?: string) {
    const rowId = userEmail ? userEmail.trim().toLowerCase() : 'default';
    const payload: Record<string, any> = {
      id: rowId,
      syllabus_progress: body.syllabus_progress || {},
      video_watch: body.video_watch || {},
      daily_schedule: body.daily_schedule || [],
      updated_at: new Date().toISOString(),
    };
    if (body.extra_state !== undefined) {
      payload.extra_state = body.extra_state;
    }
    const { error } = await supabase
      .from('rrb_ntpc_state')
      .upsert(payload);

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

  async updateProfile(email: string, full_name?: string, profile_data?: any) {
    const cleanEmail = (email || '').trim().toLowerCase();
    const updates: Record<string, any> = { updated_at: new Date().toISOString() };
    if (full_name !== undefined) updates.full_name = full_name.trim();
    if (profile_data !== undefined) updates.profile_data = profile_data;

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

  async getQuizQuestions() {
    const { data, error } = await supabase
      .from('rrb_ntpc_quiz_questions')
      .select('*')
      .order('repeat_count', { ascending: false });

    if (error) {
      return { ok: false, error: error.message, questions: [] };
    }

    return { ok: true, questions: data || [], version: this.quizVersion, updatedAt: this.lastQuizDbUpdate };
  }

  getQuizVersion() {
    return { ok: true, version: this.quizVersion, updatedAt: this.lastQuizDbUpdate };
  }

  getQuizUpdateStream() {
    return this.quizUpdates$.asObservable();
  }

  async bulkAddQuizQuestions(questions: any[]) {
    if (!Array.isArray(questions) || questions.length === 0) {
      return { ok: false, error: 'No questions provided' };
    }

    const sanitized = questions.map((q) => {
      const subjRaw = String(q?.subject || '').trim().toLowerCase();
      const subject =
        subjRaw === 'maths' || subjRaw === 'math' || subjRaw === 'mathematics'
          ? 'Maths'
          : subjRaw === 'reasoning' || subjRaw.includes('intelligence')
          ? 'Reasoning'
          : 'GA';

      const options = Array.isArray(q?.options)
        ? q.options.map((o: any) => String(o ?? '').trim()).filter((o: string) => o.length > 0)
        : [];

      const rawIdx = Number(q?.correct_index);
      const correct_index = Number.isInteger(rawIdx) && rawIdx >= 0 && rawIdx < options.length ? rawIdx : 0;

      return {
        subject,
        topic: String(q?.topic ?? '').trim(),
        question: String(q?.question ?? '').trim(),
        options,
        correct_index,
        solution_steps: String(q?.solution_steps ?? '').trim(),
        shortcut_tip: String(q?.shortcut_tip ?? '').trim(),
        exam_year: String(q?.exam_year ?? 'CBT-1').trim(),
        is_repeated: q?.is_repeated !== undefined ? Boolean(q.is_repeated) : true,
        repeat_count: Math.max(1, Number(q?.repeat_count) || 1),
      };
    }).filter((q) => q.question.length > 0 && q.options.length >= 2);

    if (sanitized.length === 0) {
      return { ok: false, error: 'No valid questions found (each needs question text and at least 2 options).' };
    }

    const { data, error } = await supabase
      .from('rrb_ntpc_quiz_questions')
      .insert(sanitized)
      .select();

    if (error) {
      return { ok: false, error: error.message };
    }

    const added = data?.length || 0;
    this.quizVersion += 1;
    this.lastQuizDbUpdate = new Date().toISOString();
    this.quizUpdates$.next({
      version: this.quizVersion,
      added,
      updatedAt: this.lastQuizDbUpdate,
    });

    return {
      ok: true,
      added,
      version: this.quizVersion,
      updatedAt: this.lastQuizDbUpdate,
      questions: data || [],
    };
  }

  async getLiveQuiz(category?: string) {
    const decodeHtml = (str: string) =>
      (str || '')
        .replace(/&quot;/g, '"')
        .replace(/&#039;/g, "'")
        .replace(/&amp;/g, '&')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&rsquo;/g, "'")
        .replace(/&ldquo;/g, '"')
        .replace(/&rdquo;/g, '"');

    const url =
      category === 'maths'
        ? 'https://opentdb.com/api.php?amount=50&category=19&type=multiple'
        : 'https://opentdb.com/api.php?amount=50&category=9&difficulty=medium&type=multiple';

    try {
      const res = await fetch(url);
      const json: any = await res.json();
      if (!json || !Array.isArray(json.results)) {
        return { ok: false, error: 'Invalid response from live quiz API', questions: [] };
      }

      const questions = json.results.map((item: any, idx: number) => {
        const correct = decodeHtml(item.correct_answer);
        const incorrect = (item.incorrect_answers || []).map((o: string) => decodeHtml(o));
        const options = [...incorrect, correct].sort(() => Math.random() - 0.5);
        const correct_index = options.indexOf(correct);
        const cat = decodeHtml(item.category || 'General Awareness');

        return {
          id: 900000 + Date.now() + idx,
          subject: cat.toLowerCase().includes('math') ? 'Maths' : 'GA',
          topic: cat,
          question: decodeHtml(item.question),
          options,
          correct_index,
          solution_steps: `Correct Answer: ${correct}\nCategory: ${cat}\nDifficulty: ${item.difficulty || 'medium'}`,
          shortcut_tip: 'Live online practice question (OpenTDB)',
          exam_year: 'Live Online',
          is_repeated: false,
          repeat_count: 1,
        };
      });

      return { ok: true, questions };
    } catch (err: any) {
      return { ok: false, error: err?.message || 'Failed to fetch live quiz questions', questions: [] };
    }
  }

  async importPdf(fileBase64: string, fileName?: string, examYear?: string) {
    try {
      if (!fileBase64) return { ok: false, error: 'No PDF data received', questions: [] };
      console.log(`[PDF Import] Received "${fileName || 'file.pdf'}" (${Math.round(fileBase64.length / 1024)} KB base64)`);
      const pdfMod = require('pdf-parse');
      const base64Clean = fileBase64.includes(',') ? fileBase64.split(',')[1] : fileBase64;
      const buffer = Buffer.from(base64Clean, 'base64');
      let text = '';
      if (typeof pdfMod === 'function') {
        const parsed = await pdfMod(buffer);
        text = parsed?.text || '';
      } else if (pdfMod?.PDFParse) {
        const parser = new pdfMod.PDFParse({ data: buffer });
        const parsed = await parser.getText();
        text = typeof parsed === 'string' ? parsed : parsed?.text || '';
      } else if (typeof pdfMod?.default === 'function') {
        const parsed = await pdfMod.default(buffer);
        text = parsed?.text || '';
      }

      const detectedSubject = (() => {
        const lower = (fileName || '').toLowerCase();
        if (lower.includes('math')) return 'Maths';
        if (lower.includes('reasoning') || lower.includes('intelligence')) return 'Reasoning';
        return 'GA';
      })();

      const normalizedText = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
      console.log(`[PDF Import] Extracted ${normalizedText.length} chars. Preview:`, normalizedText.slice(0, 200).replace(/\n/g, ' | '));
      const blocks = normalizedText.split(/\n(?=\s*Q\.?\s*\d+[\s.:)])/i);
      const questions: any[] = [];

      for (const rawBlock of blocks) {
        const block = rawBlock.trim();
        const m = block.match(/^Q\.?\s*\d+[\s.:)]*([^\n]*)\n([\s\S]*?)\n\s*A[.)]\s*([\s\S]*?)\n\s*B[.)]\s*([\s\S]*?)\n\s*C[.)]\s*([\s\S]*?)\n\s*D[.)]\s*([\s\S]*?)(?=\n\s*Q\.?\s*\d+[\s.:)]|\nBLACKBOOK|\n\d+\s+Questions|\n--|\s*$)/i);
        if (!m) continue;

        const qText = m[2].replace(/\s+/g, ' ').trim();
        const rawOpts = [m[3], m[4], m[5], m[6]].map((o) => o.replace(/\s+/g, ' ').trim());
        const correctIdx = rawOpts.findIndex((o) => o.includes('✓'));
        const cleanOpts = rawOpts.map((o) => o.replace(/✓/g, '').trim());

        if (!qText || cleanOpts.some((o) => !o)) continue;

        const topicRaw = (m[1] || '').trim();
        const subj = topicRaw.toLowerCase().includes('math')
          ? 'Maths'
          : topicRaw.toLowerCase().includes('reason') || topicRaw.toLowerCase().includes('intelligence')
          ? 'Reasoning'
          : detectedSubject;

        questions.push({
          subject: subj,
          topic: topicRaw || subj,
          question: qText,
          options: cleanOpts,
          correct_index: correctIdx >= 0 ? correctIdx : 0,
          solution_steps: `Official Answer: ${String.fromCharCode(65 + (correctIdx >= 0 ? correctIdx : 0))}. ${cleanOpts[correctIdx >= 0 ? correctIdx : 0]}`,
          shortcut_tip: fileName ? `Source: ${fileName}` : 'Official CBT-1 Answer Key',
          exam_year: examYear || 'CBT-1 2026',
          is_repeated: true,
          repeat_count: 1,
        });
      }

      console.log(`[PDF Import] Blocks: ${blocks.length}, Parsed questions: ${questions.length}`);
      if (questions.length === 0) {
        return {
          ok: false,
          error: `Extracted ${normalizedText.length} chars (${blocks.length} blocks), but 0 matched Q1 / A. B. C. D. format. Check backend terminal log for text preview.`,
          questions: [],
        };
      }

      return { ok: true, extracted: questions.length, questions };
    } catch (err: any) {
      return { ok: false, error: err?.message || 'PDF parsing failed', questions: [] };
    }
  }

  async getDbStats() {
    try {
      const [usersRes, stateRes, quizRes] = await Promise.all([
        supabase.from('rrb_ntpc_users').select('id', { count: 'exact', head: true }),
        supabase.from('rrb_ntpc_state').select('*'),
        supabase.from('rrb_ntpc_quiz_questions').select('id, subject, is_repeated, question, options, solution_steps, shortcut_tip'),
      ]);

      const usersCount = usersRes.count || 0;
      const states = stateRes.data || [];
      const quizzes = quizRes.data || [];

      const stateBytes = Buffer.byteLength(JSON.stringify(states), 'utf8');
      const quizBytes = Buffer.byteLength(JSON.stringify(quizzes), 'utf8');
      const totalBytes = stateBytes + quizBytes;

      const bySubject = {
        Maths: quizzes.filter((q: any) => q.subject === 'Maths').length,
        Reasoning: quizzes.filter((q: any) => q.subject === 'Reasoning').length,
        GA: quizzes.filter((q: any) => q.subject === 'GA').length,
      };
      const repeatedCount = quizzes.filter((q: any) => q.is_repeated).length;

      let host = 'supabase.co';
      try {
        host = new URL(SUPABASE_URL).host;
      } catch {}

      return {
        ok: true,
        connected: !usersRes.error && !stateRes.error && !quizRes.error,
        projectHost: host,
        mode: SUPABASE_SERVICE_ROLE_KEY ? 'service_role' : 'anon',
        tables: {
          rrb_ntpc_users: usersCount,
          rrb_ntpc_state: states.length,
          rrb_ntpc_quiz_questions: quizzes.length,
        },
        totalRows: usersCount + states.length + quizzes.length,
        quizBreakdown: {
          ...bySubject,
          repeated: repeatedCount,
        },
        storageEstimate: {
          stateKB: Number((stateBytes / 1024).toFixed(2)),
          quizKB: Number((quizBytes / 1024).toFixed(2)),
          totalKB: Number((totalBytes / 1024).toFixed(2)),
          freeTierLimitMB: 500,
        },
        quizVersion: this.quizVersion,
        lastQuizDbUpdate: this.lastQuizDbUpdate,
        checkedAt: new Date().toISOString(),
      };
    } catch (err: any) {
      return {
        ok: false,
        connected: false,
        error: err?.message || 'Failed to read DB stats',
      };
    }
  }
}
