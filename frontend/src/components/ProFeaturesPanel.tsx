'use client';
import React, { useEffect, useState } from 'react';

interface MockEntry {
  id: string;
  name: string;
  date: string;
  maths: number;
  reasoning: number;
  ga: number;
  accuracy: number;
}

const STORAGE_DATE_KEY = 'rrb_ntpc_exam_date';
const STORAGE_MOCKS_KEY = 'rrb_ntpc_mock_scores';
const STORAGE_NOTES_KEY = 'rrb_ntpc_quick_notes';

export default function ProFeaturesPanel() {
  const [examDate, setExamDate] = useState<string>('2027-03-15');
  const [mocks, setMocks] = useState<MockEntry[]>([]);
  const [notes, setNotes] = useState<string>('');
  const [form, setForm] = useState({ name: '', maths: '', reasoning: '', ga: '', accuracy: '' });
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const savedDate = localStorage.getItem(STORAGE_DATE_KEY);
      if (savedDate) setExamDate(savedDate);
      const savedMocks = localStorage.getItem(STORAGE_MOCKS_KEY);
      if (savedMocks) setMocks(JSON.parse(savedMocks));
      const savedNotes = localStorage.getItem(STORAGE_NOTES_KEY);
      if (savedNotes) setNotes(savedNotes);
    } catch {
      // ignore storage errors
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try { localStorage.setItem(STORAGE_DATE_KEY, examDate); } catch {}
  }, [examDate, loaded]);

  useEffect(() => {
    if (!loaded) return;
    try { localStorage.setItem(STORAGE_MOCKS_KEY, JSON.stringify(mocks)); } catch {}
  }, [mocks, loaded]);

  useEffect(() => {
    if (!loaded) return;
    try { localStorage.setItem(STORAGE_NOTES_KEY, notes); } catch {}
  }, [notes, loaded]);

  const daysLeft = (() => {
    const target = new Date(examDate + 'T00:00:00');
    const now = new Date();
    const diff = Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return Number.isNaN(diff) ? 0 : diff;
  })();

  const addMock = (e: React.FormEvent) => {
    e.preventDefault();
    const label = form.name.trim() || `CBT Mock #${mocks.length + 1}`;
    const entry: MockEntry = {
      id: Date.now().toString(),
      name: label,
      date: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }),
      maths: Math.max(0, Number(form.maths) || 0),
      reasoning: Math.max(0, Number(form.reasoning) || 0),
      ga: Math.max(0, Number(form.ga) || 0),
      accuracy: Math.min(100, Math.max(0, Number(form.accuracy) || 0)),
    };
    setMocks([entry, ...mocks]);
    setForm({ name: '', maths: '', reasoning: '', ga: '', accuracy: '' });
  };

  const removeMock = (id: string) => setMocks(mocks.filter(m => m.id !== id));

  const avgTotal = mocks.length
    ? (mocks.reduce((acc, m) => acc + m.maths + m.reasoning + m.ga, 0) / mocks.length).toFixed(1)
    : '0.0';

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '8px 10px',
    borderRadius: 8,
    border: '1px solid var(--border-strong)',
    background: 'var(--card-alt)',
    color: 'var(--text)',
    fontSize: '0.84rem',
  };

  return (
    <div style={{ marginBottom: 20 }}>
      <div className="two-col">
        {/* Exam Countdown Card */}
        <div className="card" style={{ marginBottom: 0, borderLeft: '4px solid var(--primary)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <div>
              <div style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Exam Countdown
              </div>
              <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--primary)', marginTop: 4 }}>
                {daysLeft > 0 ? `${daysLeft} days left` : daysLeft === 0 ? 'Exam Day!' : `${Math.abs(daysLeft)} days ago`}
              </div>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.72rem', color: 'var(--muted)', marginBottom: 4 }}>Target Date</label>
              <input type="date" value={examDate} onChange={e => setExamDate(e.target.value)} style={inputStyle} />
            </div>
          </div>
          <div style={{ fontSize: '0.82rem', color: 'var(--text-sec)', marginTop: 10 }}>
            Avg Mock Score: <strong style={{ color: 'var(--accent)' }}>{avgTotal} / 100</strong> ({mocks.length} tests logged)
          </div>
        </div>

        {/* Quick Notes / Formula Scratchpad */}
        <div className="card" style={{ marginBottom: 0, borderLeft: '4px solid var(--accent)' }}>
          <div style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 6 }}>
            Quick Revision Notes / Formulas
          </div>
          <textarea
            value={notes}
            onChange={e => setNotes(e.target.value)}
            placeholder="Write shortcuts, tricky formulas, or weak topics to revise today..."
            rows={3}
            style={{ ...inputStyle, resize: 'vertical' }}
          />
        </div>
      </div>

      {/* Mock Test Score Tracker */}
      <div className="card" style={{ marginTop: 20, marginBottom: 0 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap', gap: 8 }}>
          <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 700, color: 'var(--text)' }}>
            CBT Mock Test Score Tracker
          </h3>
          <span style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>
            Saved locally · Track Maths, Reasoning & GA
          </span>
        </div>

        <form onSubmit={addMock} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))', gap: 8, marginBottom: 14 }}>
          <input
            type="text"
            placeholder="Test name"
            value={form.name}
            onChange={e => setForm({ ...form, name: e.target.value })}
            style={inputStyle}
          />
          <input
            type="number"
            placeholder="Maths"
            min={0}
            value={form.maths}
            onChange={e => setForm({ ...form, maths: e.target.value })}
            style={inputStyle}
          />
          <input
            type="number"
            placeholder="Reasoning"
            min={0}
            value={form.reasoning}
            onChange={e => setForm({ ...form, reasoning: e.target.value })}
            style={inputStyle}
          />
          <input
            type="number"
            placeholder="GA"
            min={0}
            value={form.ga}
            onChange={e => setForm({ ...form, ga: e.target.value })}
            style={inputStyle}
          />
          <input
            type="number"
            placeholder="Acc %"
            min={0}
            max={100}
            value={form.accuracy}
            onChange={e => setForm({ ...form, accuracy: e.target.value })}
            style={inputStyle}
          />
          <button type="submit" className="btn">+ Add Mock</button>
        </form>

        {mocks.length === 0 ? (
          <div style={{ fontSize: '0.84rem', color: 'var(--muted)', padding: '8px 0' }}>
            No mock tests logged yet. Add your first CBT score above to track progress.
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.84rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border)', textAlign: 'left', color: 'var(--muted)' }}>
                  <th style={{ padding: '8px 6px' }}>Test</th>
                  <th style={{ padding: '8px 6px' }}>Date</th>
                  <th style={{ padding: '8px 6px', color: 'var(--maths)' }}>Maths</th>
                  <th style={{ padding: '8px 6px', color: 'var(--reasoning)' }}>Reasoning</th>
                  <th style={{ padding: '8px 6px', color: 'var(--ga)' }}>GA</th>
                  <th style={{ padding: '8px 6px' }}>Total</th>
                  <th style={{ padding: '8px 6px' }}>Accuracy</th>
                  <th style={{ padding: '8px 6px' }}></th>
                </tr>
              </thead>
              <tbody>
                {mocks.map(m => (
                  <tr key={m.id} style={{ borderBottom: '1px solid var(--border)' }}>
                    <td style={{ padding: '8px 6px', fontWeight: 600 }}>{m.name}</td>
                    <td style={{ padding: '8px 6px', color: 'var(--muted)' }}>{m.date}</td>
                    <td style={{ padding: '8px 6px' }}>{m.maths}</td>
                    <td style={{ padding: '8px 6px' }}>{m.reasoning}</td>
                    <td style={{ padding: '8px 6px' }}>{m.ga}</td>
                    <td style={{ padding: '8px 6px', fontWeight: 700, color: 'var(--primary)' }}>{m.maths + m.reasoning + m.ga}</td>
                    <td style={{ padding: '8px 6px' }}>{m.accuracy}%</td>
                    <td style={{ padding: '8px 6px', textAlign: 'right' }}>
                      <button
                        type="button"
                        className="btn sec"
                        style={{ padding: '4px 8px', fontSize: '0.74rem' }}
                        onClick={() => removeMock(m.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
