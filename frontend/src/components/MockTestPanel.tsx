'use client';
import React, { useEffect, useMemo, useState } from 'react';

interface QuizQuestion {
  id: number;
  subject: 'Maths' | 'Reasoning' | 'GA';
  topic?: string;
  question: string;
  options: string[];
  correct_index: number;
  solution_steps?: string;
  shortcut_tip?: string;
  exam_year?: string;
}

type QStatus = 'not_visited' | 'not_answered' | 'answered' | 'marked' | 'answered_marked';

const EXAM_DURATION_SEC = 90 * 60; // 90 minutes (RRB NTPC CBT-1)

const FALLBACK_QUESTIONS: QuizQuestion[] = [
  {
    id: 1001,
    subject: 'Maths',
    topic: 'Percentage',
    question: 'If the price of sugar increases by 25%, by what percent should a family reduce its consumption so that the expenditure remains the same?',
    options: ['15%', '20%', '25%', '30%'],
    correct_index: 1,
    solution_steps: '[25 / (100 + 25)] × 100 = 20%.',
    exam_year: 'CBT-1',
  },
  {
    id: 1002,
    subject: 'Maths',
    topic: 'Time & Work',
    question: 'A can complete a work in 12 days and B can complete it in 18 days. Working together, in how many days will they finish the work?',
    options: ['6.5 days', '7.2 days', '8 days', '9 days'],
    correct_index: 1,
    solution_steps: '(12 × 18) / (12 + 18) = 216 / 30 = 7.2 days.',
    exam_year: 'CBT-1',
  },
  {
    id: 1003,
    subject: 'Reasoning',
    topic: 'Number Series',
    question: 'Find the missing number in the series: 2, 6, 12, 20, 30, ?',
    options: ['38', '40', '42', '44'],
    correct_index: 2,
    solution_steps: 'Differences increase by 2: +4, +6, +8, +10, +12 → 30 + 12 = 42.',
    exam_year: 'CBT-1',
  },
  {
    id: 1004,
    subject: 'GA',
    topic: 'Polity',
    question: 'Which Article of the Indian Constitution is known as the "Heart and Soul of the Constitution" by Dr. B. R. Ambedkar?',
    options: ['Article 14', 'Article 19', 'Article 21', 'Article 32'],
    correct_index: 3,
    solution_steps: 'Article 32 (Right to Constitutional Remedies).',
    exam_year: 'CBT-1',
  },
  {
    id: 1005,
    subject: 'GA',
    topic: 'Science',
    question: 'What is the SI unit of Electric Resistance?',
    options: ['Volt', 'Ampere', 'Ohm', 'Watt'],
    correct_index: 2,
    solution_steps: 'By Ohm\'s Law R = V/I, SI unit of Resistance is Ohm (Ω).',
    exam_year: 'CBT-1',
  },
];

function dedupeQuestions(list: QuizQuestion[]): QuizQuestion[] {
  const seen = new Set<string>();
  const unique: QuizQuestion[] = [];
  for (const q of list) {
    const key = (q.question || '')
      .toLowerCase()
      .replace(/[^a-z0-9\u0B80-\u0BFF]+/g, ' ')
      .trim();
    if (!key || seen.has(key)) continue;
    seen.add(key);
    unique.push(q);
  }
  return unique;
}

export default function MockTestPanel() {
  const [phase, setPhase] = useState<'intro' | 'exam' | 'result'>('intro');
  const [allQuestions, setAllQuestions] = useState<QuizQuestion[]>([]);
  const [examQuestions, setExamQuestions] = useState<QuizQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [duplicatesRemoved, setDuplicatesRemoved] = useState(0);

  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [statuses, setStatuses] = useState<Record<number, QStatus>>({});
  const [timeLeft, setTimeLeft] = useState(EXAM_DURATION_SEC);
  const [sectionFilter, setSectionFilter] = useState<'All' | 'GA' | 'Maths' | 'Reasoning'>('All');
  const [showReview, setShowReview] = useState(false);

  const loadQuestions = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/study/quiz-questions', { cache: 'no-store' });
      const data = await res.json();
      const raw: QuizQuestion[] =
        data?.ok && Array.isArray(data.questions) && data.questions.length > 0
          ? data.questions
          : FALLBACK_QUESTIONS;
      const unique = dedupeQuestions(raw);
      setDuplicatesRemoved(Math.max(0, raw.length - unique.length));
      setAllQuestions(unique);
    } catch {
      setAllQuestions(FALLBACK_QUESTIONS);
      setDuplicatesRemoved(0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadQuestions();
  }, []);

  // 90-minute CBT countdown timer
  useEffect(() => {
    if (phase !== 'exam') return;
    const id = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(id);
          setPhase('result');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [phase]);

  const startExam = (limit = 100) => {
    const pool = [...allQuestions].sort(() => Math.random() - 0.5).slice(0, limit);
    setExamQuestions(pool);
    setCurrentIdx(0);
    setAnswers({});
    const initStatuses: Record<number, QStatus> = {};
    pool.forEach((_, i) => {
      initStatuses[i] = i === 0 ? 'not_answered' : 'not_visited';
    });
    setStatuses(initStatuses);
    setTimeLeft(EXAM_DURATION_SEC);
    setShowReview(false);
    setSectionFilter('All');
    setPhase('exam');
  };

  const formatTimer = (sec: number) => {
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${pad(h)}:${pad(m)}:${pad(s)}`;
  };

  const jumpTo = (idx: number) => {
    setStatuses((prev) => {
      const next = { ...prev };
      if (next[idx] === 'not_visited') next[idx] = 'not_answered';
      return next;
    });
    setCurrentIdx(idx);
  };

  const handleSaveAndNext = () => {
    setStatuses((prev) => ({
      ...prev,
      [currentIdx]: answers[currentIdx] !== undefined ? 'answered' : 'not_answered',
    }));
    if (currentIdx < examQuestions.length - 1) {
      jumpTo(currentIdx + 1);
    }
  };

  const handleMarkForReview = () => {
    setStatuses((prev) => ({
      ...prev,
      [currentIdx]: answers[currentIdx] !== undefined ? 'answered_marked' : 'marked',
    }));
    if (currentIdx < examQuestions.length - 1) {
      jumpTo(currentIdx + 1);
    }
  };

  const handleClearResponse = () => {
    setAnswers((prev) => {
      const copy = { ...prev };
      delete copy[currentIdx];
      return copy;
    });
    setStatuses((prev) => ({
      ...prev,
      [currentIdx]: 'not_answered',
    }));
  };

  const handleSubmit = () => {
    if (confirm('Submit your CBT-1 Mock Test now?')) {
      setPhase('result');
    }
  };

  const statusCounts = useMemo(() => {
    const counts = { answered: 0, not_answered: 0, not_visited: 0, marked: 0, answered_marked: 0 };
    examQuestions.forEach((_, i) => {
      const st = statuses[i] || 'not_visited';
      counts[st] += 1;
    });
    return counts;
  }, [examQuestions, statuses]);

  const resultStats = useMemo(() => {
    let correct = 0;
    let wrong = 0;
    let unattempted = 0;
    const bySubj: Record<string, { correct: number; wrong: number; total: number }> = {
      GA: { correct: 0, wrong: 0, total: 0 },
      Maths: { correct: 0, wrong: 0, total: 0 },
      Reasoning: { correct: 0, wrong: 0, total: 0 },
    };

    examQuestions.forEach((q, i) => {
      const s = bySubj[q.subject] || (bySubj[q.subject] = { correct: 0, wrong: 0, total: 0 });
      s.total += 1;
      const ans = answers[i];
      if (ans === undefined) {
        unattempted += 1;
      } else if (ans === q.correct_index) {
        correct += 1;
        s.correct += 1;
      } else {
        wrong += 1;
        s.wrong += 1;
      }
    });

    const rawScore = correct - wrong / 3;
    const accuracy = correct + wrong > 0 ? Math.round((correct / (correct + wrong)) * 100) : 0;
    return {
      correct,
      wrong,
      unattempted,
      score: Number(rawScore.toFixed(2)),
      maxScore: examQuestions.length,
      accuracy,
      bySubj,
    };
  }, [examQuestions, answers]);

  const paletteColor = (st: QStatus): { bg: string; color: string; border: string } => {
    switch (st) {
      case 'answered':
        return { bg: '#16a34a', color: '#fff', border: '#15803d' };
      case 'not_answered':
        return { bg: '#dc2626', color: '#fff', border: '#b91c1c' };
      case 'marked':
        return { bg: '#7c3aed', color: '#fff', border: '#6d28d9' };
      case 'answered_marked':
        return { bg: '#2563eb', color: '#fff', border: '#1d4ed8' };
      default:
        return { bg: 'var(--card-alt)', color: 'var(--text)', border: 'var(--border-strong)' };
    }
  };

  if (phase === 'intro') {
    return (
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 10, marginBottom: 16 }}>
          <div>
            <h2 style={{ margin: 0, color: 'var(--text)' }}>🧪 RRB NTPC CBT-1 Mock Test</h2>
            <div style={{ fontSize: '0.84rem', color: 'var(--muted)', marginTop: 4 }}>
              Real CBT-1 exam interface with 90-minute countdown, question palette, mark for review &amp; negative marking (−⅓).
            </div>
          </div>
          <button type="button" className="btn sec" onClick={loadQuestions} disabled={loading}>
            {loading ? 'Loading...' : '🔄 Reload DB Questions'}
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 12, marginBottom: 18 }}>
          <div style={{ padding: 14, borderRadius: 12, background: 'var(--card-alt)', border: '1px solid var(--border)', textAlign: 'center' }}>
            <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--primary)' }}>{allQuestions.length}</div>
            <div style={{ fontSize: '0.76rem', color: 'var(--muted)' }}>Unique Questions Ready</div>
          </div>
          <div style={{ padding: 14, borderRadius: 12, background: 'var(--card-alt)', border: '1px solid var(--border)', textAlign: 'center' }}>
            <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--maths)' }}>90 min</div>
            <div style={{ fontSize: '0.76rem', color: 'var(--muted)' }}>Exam Duration</div>
          </div>
          <div style={{ padding: 14, borderRadius: 12, background: 'var(--card-alt)', border: '1px solid var(--border)', textAlign: 'center' }}>
            <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#16a34a' }}>+1 / −⅓</div>
            <div style={{ fontSize: '0.76rem', color: 'var(--muted)' }}>Marking Scheme</div>
          </div>
          <div style={{ padding: 14, borderRadius: 12, background: 'var(--card-alt)', border: '1px solid var(--border)', textAlign: 'center' }}>
            <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--accent)' }}>{duplicatesRemoved}</div>
            <div style={{ fontSize: '0.76rem', color: 'var(--muted)' }}>Duplicates Filtered</div>
          </div>
        </div>

        <div style={{ padding: 14, borderRadius: 12, background: 'var(--card-alt)', border: '1px solid var(--border)', marginBottom: 18, fontSize: '0.84rem', color: 'var(--text-sec)', lineHeight: 1.65 }}>
          <div style={{ fontWeight: 700, color: 'var(--text)', marginBottom: 6 }}>Instructions (Same as Official CBT-1):</div>
          <div>1. Total duration of the test is <strong>90 minutes</strong>. Timer runs continuously and auto-submits at 00:00:00.</div>
          <div>2. Each correct answer awards <strong>+1 mark</strong> and each wrong answer deducts <strong>⅓ mark (0.33)</strong>.</div>
          <div>3. Use the right-side Question Palette to jump directly to any question.</div>
          <div>4. Duplicate questions are automatically removed before the exam starts.</div>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button type="button" className="btn" onClick={() => startExam(100)} disabled={loading || allQuestions.length === 0}>
            ▶️ Start Full CBT-1 Mock ({Math.min(100, allQuestions.length)} Qs)
          </button>
          <button type="button" className="btn sec" onClick={() => startExam(30)} disabled={loading || allQuestions.length === 0}>
            Quick Mock (30 Qs)
          </button>
        </div>
      </div>
    );
  }

  if (phase === 'result') {
    return (
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 18 }}>
          <div>
            <h2 style={{ margin: 0, color: 'var(--text)' }}>📊 CBT-1 Mock Test Scorecard</h2>
            <div style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>
              Time used: {formatTimer(EXAM_DURATION_SEC - timeLeft)}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" className="btn sec" onClick={() => setShowReview((p) => !p)}>
              {showReview ? 'Hide Answer Review' : '📝 Review Answers'}
            </button>
            <button type="button" className="btn" onClick={() => setPhase('intro')}>
              🔁 Take Another Mock
            </button>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 12, marginBottom: 18 }}>
          <div style={{ padding: 14, borderRadius: 12, background: 'var(--card-alt)', border: '1px solid var(--border)', textAlign: 'center' }}>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--primary)' }}>
              {resultStats.score} / {resultStats.maxScore}
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>Net Score (−⅓)</div>
          </div>
          <div style={{ padding: 14, borderRadius: 12, background: 'var(--card-alt)', border: '1px solid var(--border)', textAlign: 'center' }}>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#16a34a' }}>{resultStats.correct}</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>Correct</div>
          </div>
          <div style={{ padding: 14, borderRadius: 12, background: 'var(--card-alt)', border: '1px solid var(--border)', textAlign: 'center' }}>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#dc2626' }}>{resultStats.wrong}</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>Wrong</div>
          </div>
          <div style={{ padding: 14, borderRadius: 12, background: 'var(--card-alt)', border: '1px solid var(--border)', textAlign: 'center' }}>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--muted)' }}>{resultStats.unattempted}</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>Unattempted</div>
          </div>
          <div style={{ padding: 14, borderRadius: 12, background: 'var(--card-alt)', border: '1px solid var(--border)', textAlign: 'center' }}>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--accent)' }}>{resultStats.accuracy}%</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>Accuracy</div>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 10, marginBottom: 16 }}>
          {Object.entries(resultStats.bySubj).map(([subj, s]) => {
            const net = (s.correct - s.wrong / 3).toFixed(2);
            return (
              <div key={subj} style={{ padding: 12, borderRadius: 10, background: 'var(--card-alt)', border: '1px solid var(--border)' }}>
                <div style={{ fontWeight: 700, fontSize: '0.86rem', color: 'var(--text)' }}>{subj}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-sec)', marginTop: 4 }}>
                  Score: <strong>{net}</strong> / {s.total} · ✓ {s.correct} · ✕ {s.wrong}
                </div>
              </div>
            );
          })}
        </div>

        {showReview && (
          <div style={{ display: 'grid', gap: 10, marginTop: 14, maxHeight: 520, overflowY: 'auto' }}>
            {examQuestions.map((q, i) => {
              const userAns = answers[i];
              const isCorrect = userAns === q.correct_index;
              const isSkipped = userAns === undefined;
              return (
                <div
                  key={i}
                  style={{
                    padding: 12,
                    borderRadius: 10,
                    background: 'var(--card-alt)',
                    borderLeft: `4px solid ${isSkipped ? 'var(--muted)' : isCorrect ? '#16a34a' : '#dc2626'}`,
                    border: '1px solid var(--border)',
                  }}
                >
                  <div style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--muted)', marginBottom: 4 }}>
                    Q{i + 1} · {q.subject} · {isSkipped ? 'Skipped' : isCorrect ? 'Correct (+1)' : 'Wrong (−0.33)'}
                  </div>
                  <div style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--text)', marginBottom: 6 }}>{q.question}</div>
                  <div style={{ fontSize: '0.8rem', color: '#16a34a', fontWeight: 600 }}>
                    Correct Answer: {String.fromCharCode(65 + q.correct_index)}. {q.options[q.correct_index]}
                  </div>
                  {!isSkipped && !isCorrect && (
                    <div style={{ fontSize: '0.8rem', color: '#dc2626' }}>
                      Your Answer: {String.fromCharCode(65 + userAns)}. {q.options[userAns]}
                    </div>
                  )}
                  {q.solution_steps && (
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-sec)', marginTop: 4 }}>{q.solution_steps}</div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  // Active CBT-1 Exam UI
  const currentQ = examQuestions[currentIdx];
  const visibleIndices = examQuestions
    .map((q, i) => ({ q, i }))
    .filter(({ q }) => sectionFilter === 'All' || q.subject === sectionFilter);

  return (
    <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
      {/* CBT Exam Top Header */}
      <div
        style={{
          background: '#0f172a',
          color: '#fff',
          padding: '10px 18px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 10,
        }}
      >
        <div>
          <div style={{ fontWeight: 700, fontSize: '0.96rem' }}>RRB NTPC CBT-1 Online Mock Test</div>
          <div style={{ fontSize: '0.72rem', color: '#94a3b8' }}>
            Unique Questions: {examQuestions.length} · +1 Correct · −⅓ Wrong
          </div>
        </div>
        <div
          style={{
            padding: '6px 14px',
            borderRadius: 8,
            background: timeLeft < 300 ? '#dc2626' : '#1e293b',
            fontWeight: 800,
            fontSize: '1.05rem',
            letterSpacing: '0.06em',
            fontFamily: 'ui-monospace, monospace',
          }}
        >
          ⏱ {formatTimer(timeLeft)}
        </div>
      </div>

      {/* Section Tabs Bar */}
      <div
        style={{
          display: 'flex',
          gap: 6,
          padding: '8px 14px',
          background: 'var(--card-alt)',
          borderBottom: '1px solid var(--border)',
          flexWrap: 'wrap',
        }}
      >
        {(['All', 'GA', 'Maths', 'Reasoning'] as const).map((sec) => (
          <button
            key={sec}
            type="button"
            className={`btn ${sectionFilter === sec ? '' : 'sec'}`}
            style={{ padding: '4px 12px', fontSize: '0.76rem' }}
            onClick={() => setSectionFilter(sec)}
          >
            {sec}
          </button>
        ))}
      </div>

      {/* Main 2-Column CBT Layout */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 270px', gap: 0 }}>
        {/* Left: Question Area */}
        <div style={{ padding: 18, borderRight: '1px solid var(--border)', display: 'flex', flexDirection: 'column', minHeight: 420 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, paddingBottom: 8, borderBottom: '1px solid var(--border)' }}>
            <strong style={{ color: 'var(--text)', fontSize: '0.94rem' }}>
              Question No. {currentIdx + 1}
            </strong>
            <span style={{ fontSize: '0.74rem', fontWeight: 700, padding: '2px 8px', borderRadius: 999, background: 'var(--primary-soft)', color: 'var(--primary)' }}>
              {currentQ?.subject}{currentQ?.topic ? ` • ${currentQ.topic}` : ''}
            </span>
          </div>

          <div style={{ fontSize: '0.98rem', fontWeight: 500, color: 'var(--text)', lineHeight: 1.55, marginBottom: 18 }}>
            {currentQ?.question}
          </div>

          <div style={{ display: 'grid', gap: 10, marginBottom: 24 }}>
            {(currentQ?.options || []).map((opt, optIdx) => {
              const selected = answers[currentIdx] === optIdx;
              return (
                <label
                  key={optIdx}
                  onClick={() => setAnswers((prev) => ({ ...prev, [currentIdx]: optIdx }))}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '10px 14px',
                    borderRadius: 9,
                    border: `1.5px solid ${selected ? 'var(--primary)' : 'var(--border)'}`,
                    background: selected ? 'var(--primary-soft)' : 'var(--card-alt)',
                    cursor: 'pointer',
                    fontSize: '0.9rem',
                    color: 'var(--text)',
                  }}
                >
                  <input type="radio" name={`q_${currentIdx}`} checked={selected} onChange={() => {}} />
                  <span style={{ fontWeight: selected ? 700 : 400 }}>
                    {String.fromCharCode(65 + optIdx)}. {opt}
                  </span>
                </label>
              );
            })}
          </div>

          {/* CBT Action Buttons */}
          <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, paddingTop: 12, borderTop: '1px solid var(--border)' }}>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button type="button" className="btn sec" onClick={handleMarkForReview}>
                Mark for Review &amp; Next
              </button>
              <button type="button" className="btn sec" onClick={handleClearResponse}>
                Clear Response
              </button>
            </div>
            <button type="button" className="btn" onClick={handleSaveAndNext}>
              Save &amp; Next →
            </button>
          </div>
        </div>

        {/* Right: Question Palette */}
        <div style={{ padding: 14, background: 'var(--card-alt)', display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontWeight: 700, fontSize: '0.84rem', color: 'var(--text)', marginBottom: 8 }}>
            Question Palette
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, fontSize: '0.7rem', marginBottom: 12, color: 'var(--text-sec)' }}>
            <div><span style={{ color: '#16a34a', fontWeight: 800 }}>■</span> Answered ({statusCounts.answered})</div>
            <div><span style={{ color: '#dc2626', fontWeight: 800 }}>■</span> Not Ans ({statusCounts.not_answered})</div>
            <div><span style={{ color: '#7c3aed', fontWeight: 800 }}>■</span> Review ({statusCounts.marked})</div>
            <div><span style={{ color: 'var(--muted)', fontWeight: 800 }}>■</span> Not Visited ({statusCounts.not_visited})</div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 6, maxHeight: 280, overflowY: 'auto', marginBottom: 14 }}>
            {visibleIndices.map(({ i }) => {
              const st = statuses[i] || 'not_visited';
              const c = paletteColor(st);
              const isCurrent = i === currentIdx;
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => jumpTo(i)}
                  style={{
                    height: 34,
                    borderRadius: 6,
                    background: c.bg,
                    color: c.color,
                    border: isCurrent ? '2px solid #0f172a' : `1px solid ${c.border}`,
                    fontWeight: 700,
                    fontSize: '0.78rem',
                    cursor: 'pointer',
                  }}
                >
                  {i + 1}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            className="btn"
            style={{ width: '100%', marginTop: 'auto', background: '#16a34a' }}
            onClick={handleSubmit}
          >
            Submit Test
          </button>
        </div>
      </div>
    </div>
  );
}
