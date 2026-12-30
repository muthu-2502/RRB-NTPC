'use client';
import React, { useEffect, useState } from 'react';

interface DbStats {
  ok: boolean;
  connected: boolean;
  projectHost: string;
  mode: string;
  tables: {
    rrb_ntpc_users: number;
    rrb_ntpc_state: number;
    rrb_ntpc_quiz_questions: number;
  };
  totalRows: number;
  quizBreakdown: {
    Maths: number;
    Reasoning: number;
    GA: number;
    repeated: number;
  };
  storageEstimate: {
    stateKB: number;
    quizKB: number;
    totalKB: number;
    freeTierLimitMB: number;
  };
  quizVersion: number;
  lastQuizDbUpdate: string;
  checkedAt: string;
  error?: string;
}

export default function DbStatsCard() {
  const [stats, setStats] = useState<DbStats | null>(null);
  const [loading, setLoading] = useState(true);

  const loadStats = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/study/db-stats', { cache: 'no-store' });
      const data = await res.json();
      setStats(data);
    } catch (e: any) {
      setStats({ ok: false, connected: false, error: e?.message || 'Cannot reach backend' } as DbStats);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStats();
  }, []);

  const usedPct = stats?.storageEstimate
    ? Math.min(100, (stats.storageEstimate.totalKB / (stats.storageEstimate.freeTierLimitMB * 1024)) * 100)
    : 0;

  return (
    <div className="item" style={{ padding: 18, flexDirection: 'column', alignItems: 'flex-start', gap: 12, gridColumn: '1 / -1' }}>
      <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
        <div>
          <div style={{ fontWeight: 700, color: 'var(--text)', fontSize: '0.96rem' }}>
            🗄️ Supabase Database Info &amp; Storage
          </div>
          <div style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>
            {stats?.projectHost ? `Host: ${stats.projectHost}` : 'Live database status & table metrics'}
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <span
            style={{
              fontSize: '0.74rem',
              fontWeight: 700,
              padding: '3px 10px',
              borderRadius: 999,
              background: stats?.connected ? 'rgba(5,150,105,0.12)' : 'rgba(225,29,72,0.12)',
              color: stats?.connected ? '#059669' : '#e11d48',
            }}
          >
            {loading ? 'Checking...' : stats?.connected ? '● Connected' : '● Disconnected'}
          </span>
          <button type="button" className="btn sec" style={{ padding: '4px 10px', fontSize: '0.76rem' }} onClick={loadStats} disabled={loading}>
            🔄 Refresh
          </button>
        </div>
      </div>

      {!stats?.ok ? (
        <div style={{ fontSize: '0.82rem', color: '#e11d48' }}>
          {stats?.error || 'Could not load Supabase DB statistics.'}
        </div>
      ) : (
        <>
          <div style={{ width: '100%', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 10 }}>
            <div style={{ padding: 12, borderRadius: 10, background: 'var(--card)', border: '1px solid var(--border)' }}>
              <div style={{ fontSize: '0.72rem', color: 'var(--muted)' }}>Users (`rrb_ntpc_users`)</div>
              <div style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--primary)' }}>{stats.tables.rrb_ntpc_users}</div>
            </div>
            <div style={{ padding: 12, borderRadius: 10, background: 'var(--card)', border: '1px solid var(--border)' }}>
              <div style={{ fontSize: '0.72rem', color: 'var(--muted)' }}>Study States (`rrb_ntpc_state`)</div>
              <div style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--maths)' }}>{stats.tables.rrb_ntpc_state}</div>
            </div>
            <div style={{ padding: 12, borderRadius: 10, background: 'var(--card)', border: '1px solid var(--border)' }}>
              <div style={{ fontSize: '0.72rem', color: 'var(--muted)' }}>Quiz Questions</div>
              <div style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--accent)' }}>{stats.tables.rrb_ntpc_quiz_questions}</div>
            </div>
            <div style={{ padding: 12, borderRadius: 10, background: 'var(--card)', border: '1px solid var(--border)' }}>
              <div style={{ fontSize: '0.72rem', color: 'var(--muted)' }}>Est. Data Size</div>
              <div style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--text)' }}>{stats.storageEstimate.totalKB} KB</div>
            </div>
          </div>

          <div style={{ width: '100%' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.76rem', color: 'var(--muted)', marginBottom: 4 }}>
              <span>Estimated Free-Tier Usage ({stats.storageEstimate.totalKB} KB / {stats.storageEstimate.freeTierLimitMB} MB)</span>
              <span>{usedPct.toFixed(4)}%</span>
            </div>
            <div style={{ width: '100%', height: 8, borderRadius: 999, background: 'var(--card)', border: '1px solid var(--border)', overflow: 'hidden' }}>
              <div style={{ width: `${Math.max(0.5, usedPct)}%`, height: '100%', background: 'linear-gradient(90deg, var(--primary), var(--accent))' }} />
            </div>
          </div>

          <div style={{ width: '100%', display: 'flex', flexWrap: 'wrap', gap: '8px 16px', fontSize: '0.78rem', color: 'var(--text-sec)' }}>
            <span><strong>Maths:</strong> {stats.quizBreakdown.Maths}</span>
            <span><strong>Reasoning:</strong> {stats.quizBreakdown.Reasoning}</span>
            <span><strong>GA:</strong> {stats.quizBreakdown.GA}</span>
            <span><strong>Repeated:</strong> {stats.quizBreakdown.repeated}</span>
            <span><strong>Sync v{stats.quizVersion}</strong></span>
            <span><strong>Updated:</strong> {new Date(stats.lastQuizDbUpdate).toLocaleString()}</span>
          </div>
        </>
      )}
    </div>
  );
}
