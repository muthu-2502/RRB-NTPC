'use client';
import React, { useState } from 'react';

export default function ExamPatternAnnouncementModal() {
  const [open, setOpen] = useState(true);

  if (!open) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 990,
        background: 'rgba(7, 17, 22, 0.72)',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
      }}
    >
      <div
        className="card"
        style={{
          width: '100%',
          maxWidth: 760,
          maxHeight: '90vh',
          overflowY: 'auto',
          margin: 0,
          padding: '24px 26px',
          border: '1px solid var(--border-strong)',
          boxShadow: 'var(--shadow-lg)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, marginBottom: 14 }}>
          <div>
            <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              📢 Announcement
            </div>
            <h2 style={{ margin: '4px 0 4px 0', fontSize: '1.25rem', color: 'var(--text)' }}>
              RRB NTPC Graduate CBT 1 Exam Pattern 2026
            </h2>
            <div style={{ fontSize: '0.84rem', color: 'var(--muted)' }}>
              Practise each paper within the actual exam duration.
            </div>
          </div>
          <button
            type="button"
            className="btn sec"
            style={{ padding: '5px 10px', fontSize: '0.8rem' }}
            onClick={() => setOpen(false)}
          >
            ✕
          </button>
        </div>

        {/* Key Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, marginBottom: 16 }}>
          <div style={{ padding: 12, borderRadius: 10, background: 'var(--card-alt)', border: '1px solid var(--border)', textAlign: 'center' }}>
            <div style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--primary)' }}>100</div>
            <div style={{ fontSize: '0.76rem', color: 'var(--muted)' }}>Total marks</div>
          </div>
          <div style={{ padding: 12, borderRadius: 10, background: 'var(--card-alt)', border: '1px solid var(--border)', textAlign: 'center' }}>
            <div style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--maths)' }}>90 min</div>
            <div style={{ fontSize: '0.76rem', color: 'var(--muted)' }}>Duration</div>
          </div>
          <div style={{ padding: 12, borderRadius: 10, background: 'var(--card-alt)', border: '1px solid var(--border)', textAlign: 'center' }}>
            <div style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--yt)' }}>−⅓</div>
            <div style={{ fontSize: '0.76rem', color: 'var(--muted)' }}>Wrong answer</div>
          </div>
        </div>

        {/* Pattern Table */}
        <div style={{ overflowX: 'auto', marginBottom: 10 }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.84rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border)', color: 'var(--muted)', textAlign: 'left' }}>
                <th style={{ padding: '8px 6px' }}>Subject</th>
                <th style={{ padding: '8px 6px', textAlign: 'center' }}>Questions</th>
                <th style={{ padding: '8px 6px', textAlign: 'center' }}>Marks</th>
                <th style={{ padding: '8px 6px', textAlign: 'center' }}>Share</th>
              </tr>
            </thead>
            <tbody>
              <tr style={{ borderBottom: '1px solid var(--border)' }}>
                <td style={{ padding: '8px 6px', fontWeight: 600 }}>General Awareness</td>
                <td style={{ padding: '8px 6px', textAlign: 'center' }}>40</td>
                <td style={{ padding: '8px 6px', textAlign: 'center' }}>40</td>
                <td style={{ padding: '8px 6px', textAlign: 'center', color: 'var(--ga)', fontWeight: 700 }}>40%</td>
              </tr>
              <tr style={{ borderBottom: '1px solid var(--border)' }}>
                <td style={{ padding: '8px 6px', fontWeight: 600 }}>Mathematics</td>
                <td style={{ padding: '8px 6px', textAlign: 'center' }}>30</td>
                <td style={{ padding: '8px 6px', textAlign: 'center' }}>30</td>
                <td style={{ padding: '8px 6px', textAlign: 'center', color: 'var(--maths)', fontWeight: 700 }}>30%</td>
              </tr>
              <tr style={{ borderBottom: '1px solid var(--border)' }}>
                <td style={{ padding: '8px 6px', fontWeight: 600 }}>General Intelligence &amp; Reasoning</td>
                <td style={{ padding: '8px 6px', textAlign: 'center' }}>30</td>
                <td style={{ padding: '8px 6px', textAlign: 'center' }}>30</td>
                <td style={{ padding: '8px 6px', textAlign: 'center', color: 'var(--reasoning)', fontWeight: 700 }}>30%</td>
              </tr>
              <tr style={{ background: 'var(--card-alt)' }}>
                <td style={{ padding: '8px 6px', fontWeight: 800 }}>Total</td>
                <td style={{ padding: '8px 6px', textAlign: 'center', fontWeight: 800 }}>100</td>
                <td style={{ padding: '8px 6px', textAlign: 'center', fontWeight: 800 }}>100</td>
                <td style={{ padding: '8px 6px', textAlign: 'center', fontWeight: 800 }}>100%</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div style={{ fontSize: '0.76rem', color: 'var(--muted)', marginBottom: 18 }}>
          Section distribution is indicative. Each correct answer carries 1 mark.
        </div>

        {/* High-Weightage Topics */}
        <h3 style={{ margin: '0 0 4px 0', fontSize: '1rem', color: 'var(--text)' }}>
          RRB NTPC High-Weightage Topics
        </h3>
        <div style={{ fontSize: '0.8rem', color: 'var(--muted)', marginBottom: 12 }}>
          Prioritise these frequently tested areas while revising previous year papers.
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
          <div style={{ padding: 12, borderRadius: 10, background: 'var(--card-alt)', border: '1px solid var(--border)', borderTop: '3px solid var(--ga)' }}>
            <div style={{ fontWeight: 700, fontSize: '0.88rem', color: 'var(--ga)' }}>General Awareness</div>
            <div style={{ fontSize: '0.7rem', color: 'var(--muted)', marginBottom: 8 }}>Indicative marks</div>
            {[
              ['History', '7–8'],
              ['Geography', '6'],
              ['Polity', '4'],
              ['Biology', '4'],
              ['Static GK', '3'],
            ].map(([t, m]) => (
              <div key={t} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', padding: '3px 0' }}>
                <span>{t}</span><strong>{m}</strong>
              </div>
            ))}
          </div>

          <div style={{ padding: 12, borderRadius: 10, background: 'var(--card-alt)', border: '1px solid var(--border)', borderTop: '3px solid var(--maths)' }}>
            <div style={{ fontWeight: 700, fontSize: '0.88rem', color: 'var(--maths)' }}>Mathematics</div>
            <div style={{ fontSize: '0.7rem', color: 'var(--muted)', marginBottom: 8 }}>Indicative marks</div>
            {[
              ['Profit & Loss', '3–4'],
              ['Data Interpretation', '3–4'],
              ['Speed, Time & Distance', '3–4'],
              ['Interest', '2–3'],
              ['Number System', '2–3'],
            ].map(([t, m]) => (
              <div key={t} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', padding: '3px 0' }}>
                <span>{t}</span><strong>{m}</strong>
              </div>
            ))}
          </div>

          <div style={{ padding: 12, borderRadius: 10, background: 'var(--card-alt)', border: '1px solid var(--border)', borderTop: '3px solid var(--reasoning)' }}>
            <div style={{ fontWeight: 700, fontSize: '0.88rem', color: 'var(--reasoning)' }}>Reasoning</div>
            <div style={{ fontSize: '0.7rem', color: 'var(--muted)', marginBottom: 8 }}>Indicative marks</div>
            {[
              ['Coding-Decoding', '3–4'],
              ['Venn Diagrams', '3–4'],
              ['Puzzles', '3'],
              ['Logical Word Arrangement', '3'],
              ['Order & Ranking', '2–3'],
            ].map(([t, m]) => (
              <div key={t} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', padding: '3px 0' }}>
                <span>{t}</span><strong>{m}</strong>
              </div>
            ))}
          </div>
        </div>

        <div style={{ marginTop: 18, display: 'flex', justifyContent: 'flex-end' }}>
          <button type="button" className="btn" onClick={() => setOpen(false)}>
            Got it — Start Studying
          </button>
        </div>
      </div>
    </div>
  );
}
