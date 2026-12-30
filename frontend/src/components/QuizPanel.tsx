'use client';
import React, { useCallback, useEffect, useRef, useState } from 'react';

interface QuizQuestion {
  id: number;
  subject: 'Maths' | 'Reasoning' | 'GA';
  topic?: string;
  question: string;
  options: string[];
  correct_index: number;
  solution_steps: string;
  shortcut_tip?: string;
  exam_year?: string;
  is_repeated?: boolean;
  repeat_count?: number;
}

const DEFAULT_PYQS: QuizQuestion[] = [
  {
    id: 1,
    subject: 'Maths',
    topic: 'Percentage',
    question: 'If the price of sugar increases by 25%, by what percent should a family reduce its consumption so that the expenditure remains the same?',
    options: ['15%', '20%', '25%', '30%'],
    correct_index: 1,
    solution_steps: 'Let original price = 100, consumption = 100. Expenditure = 10000.\nNew price = 125.\nTo keep expenditure 10000, new consumption = 10000 / 125 = 80.\nReduction = 100 - 80 = 20%.',
    shortcut_tip: 'Shortcut: [r / (100 + r)] × 100 = [25 / 125] × 100 = 20%.',
    exam_year: 'CBT-1 2021',
    is_repeated: true,
    repeat_count: 4,
  },
  {
    id: 2,
    subject: 'Maths',
    topic: 'Time & Work',
    question: 'A can complete a work in 12 days and B can complete it in 18 days. Working together, in how many days will they finish the work?',
    options: ['6.5 days', '7.2 days', '8 days', '9 days'],
    correct_index: 1,
    solution_steps: 'LCM of 12 and 18 = 36 units (total work).\nA 1-day work = 36/12 = 3 units.\nB 1-day work = 36/18 = 2 units.\nCombined 1-day work = 5 units.\nTotal time = 36/5 = 7.2 days.',
    shortcut_tip: 'Shortcut: (A × B) / (A + B) = (12 × 18) / (12 + 18) = 7.2 days.',
    exam_year: 'CBT-1 2021',
    is_repeated: true,
    repeat_count: 5,
  },
  {
    id: 3,
    subject: 'Reasoning',
    topic: 'Number Series',
    question: 'Find the missing number in the series: 2, 6, 12, 20, 30, ?',
    options: ['38', '40', '42', '44'],
    correct_index: 2,
    solution_steps: 'Differences: 6-2=4, 12-6=6, 20-12=8, 30-20=10.\nNext difference = 12.\nMissing number = 30 + 12 = 42.',
    shortcut_tip: 'Pattern: n(n+1) → 1×2=2, 2×3=6, 3×4=12, 4×5=20, 5×6=30, 6×7=42.',
    exam_year: 'CBT-1 2020',
    is_repeated: true,
    repeat_count: 3,
  },
  {
    id: 4,
    subject: 'GA',
    topic: 'Polity',
    question: 'Which Article of the Indian Constitution is known as the "Heart and Soul of the Constitution" by Dr. B. R. Ambedkar?',
    options: ['Article 14', 'Article 19', 'Article 21', 'Article 32'],
    correct_index: 3,
    solution_steps: 'Dr. B. R. Ambedkar described Article 32 (Right to Constitutional Remedies) as the "Heart and Soul of the Indian Constitution".',
    shortcut_tip: 'Memory Tip: Article 32 = Supreme Court writs.',
    exam_year: 'CBT-2 2022',
    is_repeated: true,
    repeat_count: 6,
  },
  {
    id: 5,
    subject: 'GA',
    topic: 'Science',
    question: 'What is the SI unit of Electric Resistance?',
    options: ['Volt', 'Ampere', 'Ohm', 'Watt'],
    correct_index: 2,
    solution_steps: 'According to Ohm\'s Law, V = IR, so R = V / I.\nThe SI unit of Resistance (R) is Ohm (Ω).',
    shortcut_tip: 'Quick Map: Voltage → Volt, Current → Ampere, Resistance → Ohm, Power → Watt.',
    exam_year: 'CBT-1 2021',
    is_repeated: true,
    repeat_count: 5,
  },
];

export default function QuizPanel() {
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [mode, setMode] = useState<'saved' | 'live'>('saved');
  const [loading, setLoading] = useState(true);
  const [liveLoading, setLiveLoading] = useState(false);
  const [subject, setSubject] = useState<string>('All');
  const [repeatedOnly, setRepeatedOnly] = useState<boolean>(false);
  const [selected, setSelected] = useState<Record<number, number>>({});
  const [showSolution, setShowSolution] = useState<Record<number, boolean>>({});
  const [expanded, setExpanded] = useState<Record<number, boolean>>({});
  const [syncNotice, setSyncNotice] = useState<string>('');
  const [livePendingBanner, setLivePendingBanner] = useState(false);

  const versionRef = useRef<number | null>(null);
  const modeRef = useRef<'saved' | 'live'>('saved');
  modeRef.current = mode;

  const loadSaved = useCallback(async (opts?: { silent?: boolean }) => {
    const silent = Boolean(opts?.silent);
    if (!silent) setLoading(true);
    try {
      const res = await fetch('/api/study/quiz-questions', { cache: 'no-store' });
      const data = await res.json();
      if (data?.ok && Array.isArray(data.questions) && data.questions.length > 0) {
        setQuestions(data.questions);
        if (typeof data.version === 'number') {
          versionRef.current = data.version;
        }
      } else if (!silent) {
        setQuestions(DEFAULT_PYQS);
      }
      setMode('saved');
      setLivePendingBanner(false);
    } catch {
      if (!silent) setQuestions(DEFAULT_PYQS);
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  const handleRemoteUpdate = useCallback(
    (incomingVersion?: number, added?: number) => {
      if (typeof incomingVersion === 'number' && versionRef.current === incomingVersion) {
        return;
      }
      if (modeRef.current === 'saved') {
        loadSaved({ silent: true });
        setSyncNotice(
          added && added > 0
            ? `🔄 Live update: ${added} new question(s) added from DB!`
            : '🔄 Live update: Quiz bank refreshed with latest DB questions!',
        );
        setTimeout(() => setSyncNotice(''), 5000);
      } else {
        if (typeof incomingVersion === 'number') versionRef.current = incomingVersion;
        setLivePendingBanner(true);
      }
    },
    [loadSaved],
  );

  useEffect(() => {
    loadSaved();
  }, [loadSaved]);

  // Real-time sync across all users & tabs: SSE + BroadcastChannel + custom event + version polling fallback
  useEffect(() => {
    let es: EventSource | null = null;
    try {
      es = new EventSource('/api/study/quiz-stream');
      es.onmessage = (ev) => {
        try {
          const payload = JSON.parse(ev.data);
          handleRemoteUpdate(payload?.version, payload?.added);
        } catch {}
      };
    } catch {}

    let bc: BroadcastChannel | null = null;
    try {
      bc = new BroadcastChannel('rrb_ntpc_quiz_sync');
      bc.onmessage = (ev) => {
        handleRemoteUpdate(ev.data?.version, ev.data?.added);
      };
    } catch {}

    const onWindowUpdate = (ev: Event) => {
      const detail = (ev as CustomEvent)?.detail;
      handleRemoteUpdate(detail?.version, detail?.added);
    };
    window.addEventListener('rrb-quiz-updated', onWindowUpdate);

    const pollId = setInterval(async () => {
      try {
        const res = await fetch('/api/study/quiz-version', { cache: 'no-store' });
        if (!res.ok) return;
        const data = await res.json();
        if (data?.ok && typeof data.version === 'number') {
          if (versionRef.current === null) {
            versionRef.current = data.version;
          } else if (data.version !== versionRef.current) {
            handleRemoteUpdate(data.version);
          }
        }
      } catch {}
    }, 15000);

    return () => {
      if (es) es.close();
      if (bc) bc.close();
      window.removeEventListener('rrb-quiz-updated', onWindowUpdate);
      clearInterval(pollId);
    };
  }, [handleRemoteUpdate]);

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

  const loadLiveOnline = async (category: 'gk' | 'maths') => {
    setLiveLoading(true);
    try {
      let loaded: QuizQuestion[] = [];
      try {
        const res = await fetch(`/api/study/live-quiz?category=${category}`);
        if (res.ok) {
          const data = await res.json();
          if (data?.ok && Array.isArray(data.questions)) loaded = data.questions;
        }
      } catch {
        // fallback directly to OpenTDB below
      }

      if (loaded.length === 0) {
        const url =
          category === 'maths'
            ? 'https://opentdb.com/api.php?amount=50&category=19&type=multiple'
            : 'https://opentdb.com/api.php?amount=50&category=9&difficulty=medium&type=multiple';
        const res = await fetch(url);
        const json = await res.json();
        if (json?.results && Array.isArray(json.results)) {
          loaded = json.results.map((item: any, idx: number) => {
            const correct = decodeHtml(item.correct_answer);
            const incorrect = (item.incorrect_answers || []).map((o: string) => decodeHtml(o));
            const options = [...incorrect, correct].sort(() => Math.random() - 0.5);
            const cat = decodeHtml(item.category || 'General Awareness');
            return {
              id: 900000 + Date.now() + idx,
              subject: cat.toLowerCase().includes('math') ? 'Maths' : 'GA',
              topic: cat,
              question: decodeHtml(item.question),
              options,
              correct_index: options.indexOf(correct),
              solution_steps: `Correct Answer: ${correct}\nCategory: ${cat}\nDifficulty: ${item.difficulty || 'medium'}`,
              shortcut_tip: 'Live online practice question (OpenTDB)',
              exam_year: 'Live Online',
              is_repeated: false,
              repeat_count: 1,
            };
          });
        }
      }

      if (loaded.length > 0) {
        setQuestions(loaded);
        setMode('live');
        setSelected({});
        setShowSolution({});
        setExpanded({});
        setSubject('All');
        setRepeatedOnly(false);
        setSyncNotice('');
      }
    } catch {
      // ignore fetch error
    } finally {
      setLiveLoading(false);
    }
  };

  const filtered = questions.filter((q) => {
    if (subject !== 'All' && q.subject !== subject) return false;
    if (repeatedOnly && !q.is_repeated) return false;
    return true;
  });

  return (
    <div className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 16 }}>
        <div>
          <h3 style={{ margin: 0, color: 'var(--text)' }}>🧠 RRB NTPC Repeated PYQ Quiz</h3>
          <div style={{ fontSize: '0.8rem', color: 'var(--muted)', marginTop: 2 }}>
            Practice high-frequency questions with 1-tap full solutions &amp; live DB sync ({filtered.length} shown)
          </div>
        </div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
          {['All', 'Maths', 'Reasoning', 'GA'].map((s) => (
            <button
              key={s}
              className={`btn ${subject === s ? '' : 'sec'}`}
              style={{ padding: '6px 12px', fontSize: '0.78rem' }}
              onClick={() => {
                setSubject(s);
                if (mode === 'live' && s !== 'All') {
                  loadSaved({ silent: true });
                }
              }}
            >
              {s}
            </button>
          ))}
          <button
            type="button"
            className="btn sec"
            style={{ padding: '6px 12px', fontSize: '0.78rem', marginLeft: 4 }}
            onClick={() => loadLiveOnline('gk')}
            disabled={liveLoading}
          >
            {liveLoading ? 'Loading...' : '🌐 Live GK (50)'}
          </button>
          <button
            type="button"
            className="btn sec"
            style={{ padding: '6px 12px', fontSize: '0.78rem' }}
            onClick={() => loadLiveOnline('maths')}
            disabled={liveLoading}
          >
            {liveLoading ? 'Loading...' : '🧮 Live Maths (50)'}
          </button>
          <button
            type="button"
            className={`btn ${mode === 'saved' ? '' : 'sec'}`}
            style={{ padding: '6px 12px', fontSize: '0.78rem' }}
            onClick={() => loadSaved()}
          >
            🔁 Repeated PYQs
          </button>

          <label style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: '0.8rem', color: 'var(--text-sec)', marginLeft: 6, cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={repeatedOnly}
              onChange={(e) => setRepeatedOnly(e.target.checked)}
            />
            Repeated Only
          </label>
        </div>
      </div>

      {syncNotice && (
        <div
          style={{
            marginBottom: 12,
            padding: '8px 12px',
            borderRadius: 9,
            background: 'rgba(5, 150, 105, 0.12)',
            color: '#059669',
            fontSize: '0.8rem',
            fontWeight: 600,
          }}
        >
          {syncNotice}
        </div>
      )}

      {livePendingBanner && mode === 'live' && (
        <div
          style={{
            marginBottom: 12,
            padding: '8px 12px',
            borderRadius: 9,
            background: 'var(--primary-soft)',
            color: 'var(--primary)',
            fontSize: '0.8rem',
            fontWeight: 600,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 8,
            flexWrap: 'wrap',
          }}
        >
          <span>🔄 New RRB NTPC PYQs were uploaded to the DB!</span>
          <button type="button" className="btn" style={{ padding: '4px 10px', fontSize: '0.75rem' }} onClick={() => loadSaved()}>
            Load Latest PYQs
          </button>
        </div>
      )}

      {loading ? (
        <div style={{ padding: 24, textAlign: 'center', color: 'var(--muted)' }}>Loading repeated PYQ questions...</div>
      ) : filtered.length === 0 ? (
        <div style={{ padding: 24, textAlign: 'center', color: 'var(--muted)', fontSize: '0.86rem' }}>
          No matching questions for this filter.
        </div>
      ) : (
        <div style={{ display: 'grid', gap: 14 }}>
          {filtered.map((q, idx) => {
            const picked = selected[q.id];
            const revealed = !!showSolution[q.id];
            const isOpen = !!expanded[q.id];
            const isCorrect = picked === q.correct_index;

            return (
              <div
                key={q.id}
                style={{
                  padding: 14,
                  borderRadius: 12,
                  background: 'var(--card-alt)',
                  border: '1px solid var(--border)',
                }}
              >
                <div
                  onClick={() => setExpanded((prev) => ({ ...prev, [q.id]: !prev[q.id] }))}
                  style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, cursor: 'pointer' }}
                >
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text)' }}>
                      {isOpen ? '▾' : '▸'} Q{idx + 1}
                    </span>
                    <span style={{ fontSize: '0.72rem', fontWeight: 700, padding: '3px 8px', borderRadius: 999, background: 'var(--primary-soft)', color: 'var(--primary)' }}>
                      {q.subject}{q.topic ? ` • ${q.topic}` : ''}
                    </span>
                    {q.exam_year && (
                      <span style={{ fontSize: '0.72rem', fontWeight: 600, padding: '3px 8px', borderRadius: 999, background: 'rgba(217,119,6,0.12)', color: 'var(--accent)' }}>
                        Asked in: {q.exam_year}{q.repeat_count && q.repeat_count > 1 ? ` (${q.repeat_count}×)` : ''}
                      </span>
                    )}
                    {picked !== undefined && (
                      <span style={{ fontSize: '0.72rem', fontWeight: 700, color: isCorrect ? '#059669' : '#e11d48' }}>
                        {isCorrect ? '✓ Correct' : '✕ Wrong'}
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    className="btn sec"
                    style={{ padding: '4px 10px', fontSize: '0.74rem' }}
                    onClick={(e) => {
                      e.stopPropagation();
                      setExpanded((prev) => ({ ...prev, [q.id]: !prev[q.id] }));
                    }}
                  >
                    {isOpen ? 'Collapse' : 'Open Question'}
                  </button>
                </div>

                {isOpen && (
                  <div style={{ marginTop: 12, paddingTop: 12, borderTop: '1px dashed var(--border)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8, marginBottom: 12 }}>
                      <div style={{ fontWeight: 600, color: 'var(--text)', fontSize: '0.94rem', lineHeight: 1.45 }}>
                        {q.question}
                      </div>
                      <button
                        type="button"
                        className="btn sec"
                        style={{ padding: '5px 10px', fontSize: '0.76rem', whiteSpace: 'nowrap' }}
                        onClick={() => setShowSolution((prev) => ({ ...prev, [q.id]: !prev[q.id] }))}
                      >
                        {revealed ? 'Hide Solution' : '💡 Show Solution'}
                      </button>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: 8 }}>
                      {(q.options || []).map((opt, optIdx) => {
                        const isPicked = picked === optIdx;
                        const isRightOpt = optIdx === q.correct_index;
                        let borderColor = 'var(--border)';
                        let bg = 'var(--card)';

                        if (revealed && isRightOpt) {
                          borderColor = '#059669';
                          bg = 'rgba(5, 150, 105, 0.12)';
                        } else if (isPicked && !isRightOpt) {
                          borderColor = '#e11d48';
                          bg = 'rgba(225, 29, 72, 0.1)';
                        } else if (isPicked && isRightOpt) {
                          borderColor = '#059669';
                          bg = 'rgba(5, 150, 105, 0.12)';
                        }

                        return (
                          <button
                            key={optIdx}
                            type="button"
                            onClick={() => setSelected((prev) => ({ ...prev, [q.id]: optIdx }))}
                            style={{
                              textAlign: 'left',
                              padding: '9px 12px',
                              borderRadius: 9,
                              border: `1.5px solid ${borderColor}`,
                              background: bg,
                              color: 'var(--text)',
                              cursor: 'pointer',
                              fontSize: '0.86rem',
                              fontWeight: isPicked || (revealed && isRightOpt) ? 600 : 400,
                            }}
                          >
                            {String.fromCharCode(65 + optIdx)}. {opt}
                          </button>
                        );
                      })}
                    </div>

                    {picked !== undefined && !revealed && (
                      <div style={{ marginTop: 8, fontSize: '0.8rem', fontWeight: 600, color: isCorrect ? '#059669' : '#e11d48' }}>
                        {isCorrect ? '✓ Correct answer!' : '✕ Incorrect — tap "💡 Show Solution" for full steps.'}
                      </div>
                    )}

                    {revealed && (
                      <div
                        style={{
                          marginTop: 12,
                          padding: 12,
                          borderRadius: 10,
                          background: 'var(--card)',
                          borderLeft: '3.5px solid var(--primary)',
                          fontSize: '0.84rem',
                          color: 'var(--text-sec)',
                          lineHeight: 1.55,
                        }}
                      >
                        <div style={{ fontWeight: 700, color: '#059669', marginBottom: 4 }}>
                          Correct Answer: {String.fromCharCode(65 + q.correct_index)}. {q.options?.[q.correct_index]}
                        </div>
                        <div style={{ whiteSpace: 'pre-line' }}>{q.solution_steps}</div>
                        {q.shortcut_tip && (
                          <div style={{ marginTop: 8, padding: '6px 10px', borderRadius: 8, background: 'rgba(217,119,6,0.1)', color: 'var(--accent)', fontWeight: 600, fontSize: '0.8rem' }}>
                            ⚡ {q.shortcut_tip}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
