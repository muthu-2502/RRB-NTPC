'use client';
import React, { useEffect, useState } from 'react';

const ADMIN_EMAIL = 'muthukrishna99647@gmail.com';
const SITE_PASSWORD = '960070';

const SECTIONS = [
  {
    id: 'maths',
    title: '2. Maths – Topic Checklist',
    items: [
      'Number System', 'Divisibility rules', 'Factors and multiples', 'Remainder',
      'LCM and HCF', 'Simplification / BODMAS', 'Fractions and decimals', 'Squares, cubes and roots',
      'Percentage', 'Ratio and Proportion', 'Average', 'Profit, Loss and Discount',
      'Simple Interest and Compound Interest', 'Time and Work', 'Pipes and Cisterns',
      'Speed, Time and Distance', 'Trains; Boats and Streams', 'Partnership',
      'Mixture and Alligation', 'Problems on Ages', 'Algebra', 'Geometry',
      'Mensuration – 2D and 3D', 'Trigonometry', 'Statistics', 'Data Interpretation',
    ],
  },
  {
    id: 'reasoning',
    title: '3. Reasoning – Topic Checklist',
    items: [
      'Analogy and Classification', 'Number / Alphabet / Mixed Series', 'Coding and Decoding',
      'Mathematical Operations', 'Blood Relations', 'Direction Sense', 'Order and Ranking',
      'Syllogism', 'Venn Diagrams', 'Statement and Conclusion', 'Assumption and Argument',
      'Seating Arrangement', 'Puzzles', 'Calendar and Clock', 'Mirror and Water Images',
      'Paper Folding and Embedded Figures', 'Cubes and Dice',
    ],
  },
  {
    id: 'ga',
    title: '4. General Awareness – Topic Checklist',
    items: [
      'History – Ancient, Medieval, Modern India and National Movement',
      'Geography – India, world basics, rivers, climate, agriculture, minerals',
      'Polity – Constitution, Rights, Duties, DPSP, Parliament, President, Courts, constitutional bodies',
      'Economy – GDP, inflation, budget, taxation, banking, schemes',
      'Physics – motion, force, work, energy, electricity, light',
      'Chemistry – atoms, elements, acids/bases, metals, everyday chemistry',
      'Biology – cells, human body, nutrition, diseases, plants',
      'Static GK – days, awards, books, sports, organisations, Railways',
      'Current Affairs – regular revision',
      'Computer – fundamentals, hardware/software, internet, email, MS Office, cyber safety',
    ],
  },
];

export default function DashboardPage() {
  const [unlocked, setUnlocked] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');
  const [tab, setTab] = useState('all');
  const [progress, setProgress] = useState<Record<string, boolean>>({});
  const [videoWatch, setVideoWatch] = useState<Record<string, string>>({});
  const [schedule, setSchedule] = useState<any[]>([
    { time: '06:00', subj: 'Maths', task: 'One concept + 20–30 questions', done: false },
    { time: '07:30', subj: 'Reasoning', task: 'One type + 20 questions', done: false },
    { time: '18:00', subj: 'GA', task: 'One topic + revise old notes', done: false },
  ]);
  const [player, setPlayer] = useState<{ url: string; title: string; min: boolean } | null>(null);
  const [showPwdModal, setShowPwdModal] = useState(false);
  const [oldPwd, setOldPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [pwdMsg, setPwdMsg] = useState('');

  useEffect(() => {
    if (sessionStorage.getItem('rrb_ntpc_unlocked') === '1') setUnlocked(true);
    fetch('/api/study')
      .then((r) => r.json())
      .then((data) => {
        if (data?.syllabus_progress) setProgress(data.syllabus_progress);
        if (data?.video_watch) setVideoWatch(data.video_watch);
        if (data?.daily_schedule?.length) setSchedule(data.daily_schedule);
      })
      .catch(() => {});
  }, []);

  const sync = (nextProg = progress, nextVid = videoWatch, nextSched = schedule) => {
    fetch('/api/study', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ syllabus_progress: nextProg, video_watch: nextVid, daily_schedule: nextSched }),
    }).catch(() => {});
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr('');
    try {
      const res = await fetch('/api/study/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!data.ok) {
        setErr(data.error || 'Login failed');
        return;
      }
      sessionStorage.setItem('rrb_ntpc_unlocked', '1');
      sessionStorage.setItem('rrb_ntpc_email', data.email);
      setUnlocked(true);
    } catch {
      setErr('Backend unreachable');
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/study/change-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: sessionStorage.getItem('rrb_ntpc_email') || ADMIN_EMAIL, oldPassword: oldPwd, newPassword: newPwd }),
    });
    const data = await res.json();
    setPwdMsg(data.ok ? 'Password updated in DB!' : (data.error || 'Failed to update password'));
    if (data.ok) { setOldPwd(''); setNewPwd(''); }
  };

  const total = SECTIONS.reduce((a, s) => a + s.items.length, 0);
  const done = Object.values(progress).filter(Boolean).length;
  const pct = total ? Math.round((done / total) * 100) : 0;

  if (!unlocked) {
    return (
      <div className="lock-overlay">
        <form className="lock-card" onSubmit={handleLogin}>
          <h2>🔒 RRB NTPC Dashboard</h2>
          <p style={{ color: '#64748b', fontSize: '0.86rem' }}>Admin Sign In (Next.js + NestJS)</p>
          <input type="email" placeholder="muthukrishna99647@gmail.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          <button className="btn" style={{ width: '100%' }} type="submit">Sign In</button>
          {err && <div style={{ color: '#e11d48', fontSize: '0.82rem', marginTop: 8 }}>{err}</div>}
        </form>
      </div>
    );
  }

  return (
    <>
      <header className="topbar">
        <div>
          <strong>RRB NTPC – Study Plan &amp; Tracker</strong>
          <div style={{ fontSize: '0.78rem', color: '#64748b' }}>Next.js (React) + NestJS + Supabase</div>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <span style={{ fontSize: '0.75rem', fontWeight: 700, background: '#dcfce7', color: '#166534', padding: '4px 10px', borderRadius: 999 }}>
            ADMIN ({ADMIN_EMAIL})
          </span>
          <button className="btn sec" onClick={() => setShowPwdModal(true)}>Change Password</button>
          <button className="btn sec" onClick={() => { sessionStorage.removeItem('rrb_ntpc_unlocked'); setUnlocked(false); }}>Sign Out</button>
        </div>
      </header>

      <div className="container">
        <aside className="card" style={{ position: 'sticky', top: 80 }}>
          {['all', 'maths', 'reasoning', 'ga'].map((t) => (
            <button key={t} className={`btn ${tab === t ? '' : 'sec'}`} style={{ width: '100%', marginBottom: 6, textAlign: 'left' }} onClick={() => setTab(t)}>
              {t === 'all' ? '📊 Overview' : t === 'maths' ? '📐 Maths' : t === 'reasoning' ? '🧠 Reasoning' : '🌍 General Awareness'}
            </button>
          ))}
        </aside>

        <main>
          <div className="kpi-grid">
            <div className="card">
              <div style={{ fontSize: '0.8rem', color: '#64748b' }}>Overall Progress</div>
              <div style={{ fontSize: '1.4rem', fontWeight: 800 }}>{pct}% ({done}/{total})</div>
            </div>
          </div>

          {SECTIONS.filter((s) => tab === 'all' || s.id === tab).map((sec) => (
            <div key={sec.id} className="card">
              <h3 style={{ marginTop: 0 }}>{sec.title}</h3>
              <div className="grid">
                {sec.items.map((item, idx) => {
                  const key = `${sec.id}_${idx}`;
                  const checked = !!progress[key];
                  return (
                    <div key={key} className="item">
                      <label style={{ display: 'flex', gap: 8, cursor: 'pointer' }}>
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) => {
                            const next = { ...progress, [key]: e.target.checked };
                            setProgress(next);
                            sync(next, videoWatch, schedule);
                          }}
                        />
                        <span style={{ textDecoration: checked ? 'line-through' : 'none', color: checked ? '#94a3b8' : 'inherit' }}>{item}</span>
                      </label>
                      <button
                        className="yt-pill"
                        onClick={() => {
                          const embed = sec.id === 'maths' ? 'https://www.youtube.com/embed/mebLZZR_XZg?autoplay=1' : sec.id === 'reasoning' ? 'https://www.youtube.com/embed/4yhCKUL1VVQ?autoplay=1' : 'https://www.youtube.com/embed/uokY3cg5Hjo?autoplay=1';
                          setPlayer({ url: embed, title: item, min: false });
                        }}
                      >
                        ▶ Play
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </main>
      </div>

      {player && (
        <div style={{ position: 'fixed', right: 16, bottom: 16, width: player.min ? 320 : 560, maxWidth: '94vw', background: '#fff', borderRadius: 12, border: '1px solid #e2e8f0', boxShadow: '0 16px 40px rgba(0,0,0,0.25)', overflow: 'hidden', zIndex: 100 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 12px', borderBottom: '1px solid #e2e8f0' }}>
            <strong style={{ fontSize: '0.85rem' }}>{player.title}</strong>
            <div style={{ display: 'flex', gap: 6 }}>
              <button className="btn sec" onClick={() => setPlayer({ ...player, min: !player.min })}>{player.min ? 'Expand' : 'Minimize'}</button>
              <button className="btn sec" onClick={() => setPlayer(null)}>Close</button>
            </div>
          </div>
          <div style={{ position: 'relative', paddingTop: '56.25%', background: '#000' }}>
            <iframe src={player.url} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 0 }} allow="autoplay; encrypted-media" allowFullScreen />
          </div>
        </div>
      )}
      {showPwdModal && (
        <div className="lock-overlay" onClick={() => setShowPwdModal(false)}>
          <form className="lock-card" onClick={(e) => e.stopPropagation()} onSubmit={handleChangePassword}>
            <h3>Change Admin Password</h3>
            <input type="password" placeholder="Current password" value={oldPwd} onChange={(e) => setOldPwd(e.target.value)} required />
            <input type="password" placeholder="New password" value={newPwd} onChange={(e) => setNewPwd(e.target.value)} required />
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="btn" style={{ flex: 1 }} type="submit">Update</button>
              <button className="btn sec" type="button" onClick={() => setShowPwdModal(false)}>Close</button>
            </div>
            {pwdMsg && <div style={{ marginTop: 8, fontSize: '0.82rem', color: '#4f46e5' }}>{pwdMsg}</div>}
          </form>
        </div>
      )}
    </>
  );
}
