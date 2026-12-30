-- RRB NTPC Repeated PYQ Quiz Bank Table
CREATE TABLE IF NOT EXISTS public.rrb_ntpc_quiz_questions (
  id BIGSERIAL PRIMARY KEY,
  subject TEXT NOT NULL CHECK (subject IN ('Maths', 'Reasoning', 'GA')),
  topic TEXT,
  question TEXT NOT NULL,
  options JSONB NOT NULL,
  correct_index INTEGER NOT NULL CHECK (correct_index >= 0 AND correct_index <= 3),
  solution_steps TEXT NOT NULL,
  shortcut_tip TEXT,
  exam_year TEXT,
  is_repeated BOOLEAN DEFAULT TRUE,
  repeat_count INTEGER DEFAULT 1,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Seed high-frequency repeated RRB NTPC PYQs with full solutions & shortcuts
INSERT INTO public.rrb_ntpc_quiz_questions
  (subject, topic, question, options, correct_index, solution_steps, shortcut_tip, exam_year, is_repeated, repeat_count)
VALUES
  (
    'Maths',
    'Percentage',
    'If the price of sugar increases by 25%, by what percent should a family reduce its consumption so that the expenditure remains the same?',
    '["15%", "20%", "25%", "30%"]'::jsonb,
    1,
    'Let original price = 100, consumption = 100. Expenditure = 10000.\nNew price = 125.\nTo keep expenditure 10000, new consumption = 10000 / 125 = 80.\nReduction = 100 - 80 = 20%.',
    'Shortcut: [r / (100 + r)] × 100 = [25 / 125] × 100 = 20%.',
    'CBT-1 2021',
    TRUE,
    4
  ),
  (
    'Maths',
    'Time & Work',
    'A can complete a work in 12 days and B can complete it in 18 days. Working together, in how many days will they finish the work?',
    '["6.5 days", "7.2 days", "8 days", "9 days"]'::jsonb,
    1,
    'Take LCM of 12 and 18 = 36 units (total work).\nA''s 1-day work = 36 / 12 = 3 units.\nB''s 1-day work = 36 / 18 = 2 units.\nCombined 1-day work = 3 + 2 = 5 units.\nTotal time = 36 / 5 = 7.2 days.',
    'Shortcut: (A × B) / (A + B) = (12 × 18) / (12 + 18) = 216 / 30 = 7.2 days.',
    'CBT-1 2021',
    TRUE,
    5
  ),
  (
    'Reasoning',
    'Number Series',
    'Find the missing number in the series: 2, 6, 12, 20, 30, ?',
    '["38", "40", "42", "44"]'::jsonb,
    2,
    'Find the differences between consecutive terms:\n6 - 2 = 4\n12 - 6 = 6\n20 - 12 = 8\n30 - 20 = 10\nNext difference = 12.\nMissing number = 30 + 12 = 42.',
    'Pattern: n(n+1) → 1×2=2, 2×3=6, 3×4=12, 4×5=20, 5×6=30, 6×7=42.',
    'CBT-1 2020',
    TRUE,
    3
  ),
  (
    'GA',
    'Polity',
    'Which Article of the Indian Constitution is known as the "Heart and Soul of the Constitution" by Dr. B. R. Ambedkar?',
    '["Article 14", "Article 19", "Article 21", "Article 32"]'::jsonb,
    3,
    'Dr. B. R. Ambedkar described Article 32 (Right to Constitutional Remedies) as the "Heart and Soul of the Indian Constitution" because it empowers citizens to directly approach the Supreme Court for enforcement of Fundamental Rights.',
    'Memory Tip: Article 32 = Supreme Court writs (Habeas Corpus, Mandamus, Prohibition, Quo Warranto, Certiorari).',
    'CBT-2 2022',
    TRUE,
    6
  ),
  (
    'GA',
    'Science',
    'What is the SI unit of Electric Resistance?',
    '["Volt", "Ampere", "Ohm", "Watt"]'::jsonb,
    2,
    'According to Ohm''s Law, V = IR, so R = V / I.\nThe SI unit of Voltage (V) is Volt, Current (I) is Ampere, and Resistance (R) is Ohm (Ω).',
    'Quick Map: Voltage → Volt, Current → Ampere, Resistance → Ohm, Power → Watt.',
    'CBT-1 2021',
    TRUE,
    5
  )
ON CONFLICT DO NOTHING;
