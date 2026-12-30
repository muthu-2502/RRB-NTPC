'use client';
import React, { useState } from 'react';
import * as XLSX from 'xlsx';

interface NormalizedQuestion {
  subject: 'Maths' | 'Reasoning' | 'GA';
  topic: string;
  question: string;
  options: string[];
  correct_index: number;
  solution_steps: string;
  shortcut_tip: string;
  exam_year: string;
  is_repeated: boolean;
  repeat_count: number;
}

interface VerifiedItem {
  data: NormalizedQuestion;
  errors: string[];
  warnings: string[];
}

const SAMPLE_JSON = `[
  {
    "subject": "Maths",
    "topic": "Percentage",
    "question": "If the price of sugar increases by 25%, by what percent should a family reduce its consumption so that expenditure remains unchanged?",
    "options": ["15%", "20%", "25%", "30%"],
    "correct_index": 1,
    "solution_steps": "Reduction % = [25 / (100 + 25)] × 100 = 20%.",
    "shortcut_tip": "[r / (100 + r)] × 100",
    "exam_year": "CBT-1 2026",
    "is_repeated": true,
    "repeat_count": 3
  }
]`;

export default function QuizImportCard() {
  const [importText, setImportText] = useState('');
  const [importMsg, setImportMsg] = useState('');
  const [verifiedItems, setVerifiedItems] = useState<VerifiedItem[] | null>(null);
  const [uploading, setUploading] = useState(false);

  const normalizeRow = (raw: any): NormalizedQuestion => {
    const row: Record<string, any> = {};
    Object.keys(raw || {}).forEach((k) => {
      row[k.trim().toLowerCase().replace(/\s+/g, '_')] = raw[k];
    });

    const options = Array.isArray(raw?.options)
      ? raw.options.map((v: any) => String(v ?? '').trim()).filter(Boolean)
      : [
          row.option_a ?? row.opt_a ?? row.a ?? '',
          row.option_b ?? row.opt_b ?? row.b ?? '',
          row.option_c ?? row.opt_c ?? row.c ?? '',
          row.option_d ?? row.opt_d ?? row.d ?? '',
        ]
          .map((v) => String(v).trim())
          .filter(Boolean);

    let correctIndex =
      row.correct_index !== undefined && row.correct_index !== ''
        ? Number(row.correct_index)
        : Number.NaN;

    if (Number.isNaN(correctIndex)) {
      const ans = String(row.answer ?? row.correct_answer ?? row.ans ?? '').trim().toUpperCase();
      if (ans === 'A' || ans === '1') correctIndex = 0;
      else if (ans === 'B' || ans === '2') correctIndex = 1;
      else if (ans === 'C' || ans === '3') correctIndex = 2;
      else if (ans === 'D' || ans === '4') correctIndex = 3;
      else correctIndex = -1;
    }

    const subjRaw = String(row.subject ?? '').trim().toLowerCase();
    const subject: 'Maths' | 'Reasoning' | 'GA' =
      subjRaw === 'maths' || subjRaw === 'math' || subjRaw === 'mathematics'
        ? 'Maths'
        : subjRaw === 'reasoning' || subjRaw.includes('intelligence')
        ? 'Reasoning'
        : 'GA';

    const questionText = String(row.question ?? row.ques ?? row.q ?? row.questions ?? row.title ?? '').trim();

    return {
      subject,
      topic: String(row.topic ?? '').trim(),
      question: questionText,
      options,
      correct_index: correctIndex,
      solution_steps: String(row.solution_steps ?? row.solution ?? row.explanation ?? '').trim(),
      shortcut_tip: String(row.shortcut_tip ?? row.shortcut ?? row.tip ?? '').trim(),
      exam_year: String(row.exam_year ?? row.year ?? 'CBT-1 2026').trim(),
      is_repeated: row.is_repeated !== undefined ? Boolean(row.is_repeated) : true,
      repeat_count: Math.max(1, Number(row.repeat_count) || 1),
    };
  };

  const validateList = (rawList: any[]): VerifiedItem[] => {
    const seen = new Set<string>();
    return rawList.map((raw) => {
      const data = normalizeRow(raw);
      const errors: string[] = [];
      const warnings: string[] = [];

      if (!data.question) {
        errors.push('Missing question text');
      } else {
        const key = data.question.toLowerCase();
        if (seen.has(key)) {
          warnings.push('Duplicate question inside this batch');
        }
        seen.add(key);
      }

      if (data.options.length < 2) {
        errors.push(`Need at least 2 options (found ${data.options.length})`);
      } else if (data.options.length !== 4) {
        warnings.push(`Recommended 4 options (found ${data.options.length})`);
      }

      if (
        !Number.isInteger(data.correct_index) ||
        data.correct_index < 0 ||
        data.correct_index >= data.options.length
      ) {
        errors.push(`Invalid correct_index (${data.correct_index}) — use 0 to ${Math.max(0, data.options.length - 1)}`);
      }

      if (!data.solution_steps) {
        warnings.push('No solution_steps provided');
      }
      if (!data.topic) {
        warnings.push('No topic provided');
      }

      return { data, errors, warnings };
    });
  };

  const handleTextChange = (val: string) => {
    setImportText(val);
    setVerifiedItems(null);
    setImportMsg('');
  };

  const handleVerify = () => {
    setImportMsg('');
    if (!importText.trim()) {
      setVerifiedItems(null);
      setImportMsg('❌ Please enter or paste JSON questions first.');
      return;
    }

    try {
      const parsed = JSON.parse(importText);
      const rawList = Array.isArray(parsed) ? parsed : [parsed];
      if (rawList.length === 0) {
        setVerifiedItems(null);
        setImportMsg('❌ JSON array is empty.');
        return;
      }

      const checked = validateList(rawList);
      setVerifiedItems(checked);
      const errorCount = checked.filter((item) => item.errors.length > 0).length;
      if (errorCount === 0) {
        setImportMsg(`✅ Verified ${checked.length} question(s)! Review preview below and click "Upload to DB".`);
      } else {
        setImportMsg(`⚠️ Found errors in ${errorCount} of ${checked.length} question(s). Fix or remove them before uploading.`);
      }
    } catch (e: any) {
      setVerifiedItems(null);
      setImportMsg(`❌ Invalid JSON syntax: ${e?.message || 'Check commas, quotes & brackets'}`);
    }
  };

  const handleFormatJson = () => {
    setImportMsg('');
    try {
      const parsed = JSON.parse(importText);
      setImportText(JSON.stringify(parsed, null, 2));
      setImportMsg('✅ JSON formatted cleanly.');
    } catch (e: any) {
      setImportMsg(`❌ Cannot format — invalid JSON: ${e?.message}`);
    }
  };

  const handleRemovePreviewItem = (idx: number) => {
    if (!verifiedItems) return;
    const next = verifiedItems.filter((_, i) => i !== idx);
    setVerifiedItems(next.length > 0 ? next : null);
    setImportText(JSON.stringify(next.map((item) => item.data), null, 2));
    if (next.length === 0) {
      setImportMsg('Cleared all preview items.');
    } else {
      const errorCount = next.filter((item) => item.errors.length > 0).length;
      setImportMsg(
        errorCount === 0
          ? `✅ ${next.length} valid question(s) ready to upload!`
          : `⚠️ ${errorCount} question(s) still have errors.`,
      );
    }
  };

  const readFileAsText = (file: File) =>
    new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (ev) => resolve(String(ev.target?.result || ''));
      reader.onerror = () => reject(new Error(`Failed to read ${file.name}`));
      reader.readAsText(file);
    });

  const readFileAsArrayBuffer = (file: File) =>
    new Promise<ArrayBuffer>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (ev) => resolve(ev.target?.result as ArrayBuffer);
      reader.onerror = () => reject(new Error(`Failed to read ${file.name}`));
      reader.readAsArrayBuffer(file);
    });

  const readFileAsDataURL = (file: File) =>
    new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (ev) => resolve(String(ev.target?.result || ''));
      reader.onerror = () => reject(new Error(`Failed to read ${file.name}`));
      reader.readAsDataURL(file);
    });

  const parseSingleFile = async (file: File): Promise<{ items: NormalizedQuestion[]; error?: string }> => {
    const ext = file.name.split('.').pop()?.toLowerCase();

    try {
      if (ext === 'json') {
        const text = await readFileAsText(file);
        const parsed = JSON.parse(text || '[]');
        const rawList = Array.isArray(parsed) ? parsed : [parsed];
        return { items: rawList.map(normalizeRow) };
      }

      if (ext === 'csv' || ext === 'xlsx' || ext === 'xls') {
        const buf = await readFileAsArrayBuffer(file);
        const data = new Uint8Array(buf);
        const workbook = XLSX.read(data, { type: 'array' });
        const sheet = workbook.Sheets[workbook.SheetNames[0]];
        const rows = XLSX.utils.sheet_to_json(sheet);
        const cleaned = rows.map(normalizeRow).filter((q) => q.question);
        return { items: cleaned };
      }

      if (ext === 'pdf') {
        const dataUrl = await readFileAsDataURL(file);
        const res = await fetch('/api/study/import-pdf', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ fileBase64: dataUrl, fileName: file.name, examYear: 'CBT-1 2026' }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          return { items: [], error: `${file.name}: Server error (${res.status}) ${data?.message || data?.error || res.statusText}` };
        }
        if (data?.ok && Array.isArray(data.questions)) {
          return { items: data.questions.map(normalizeRow) };
        }
        return { items: [], error: `${file.name}: ${data?.error || 'Failed to parse PDF'}` };
      }

      if (ext === 'txt' || ext === 'md') {
        const text = await readFileAsText(file);
        const blocks = text.split(/\n(?=Q\d+[\s.:)]+)/i).filter((b) => b.trim());
        const extracted: any[] = [];
        for (const block of blocks) {
          const m = block.match(/^Q\d+[\s.:)]*([^\n]*)\n([\s\S]*?)A[.)]\s*([\s\S]*?)B[.)]\s*([\s\S]*?)C[.)]\s*([\s\S]*?)D[.)]\s*([\s\S]*?)(?=\nAnswer\s*:|\nSolution\s*:|\nQ\d+[\s.:)]|$)/i);
          if (!m) continue;
          const rawOpts = [m[3], m[4], m[5], m[6]].map((o) => o.replace(/\s+/g, ' ').trim());
          let correctIdx = rawOpts.findIndex((o) => o.includes('✓'));
          const ansMatch = block.match(/Answer\s*:\s*([A-D1-4])/i);
          if (correctIdx < 0 && ansMatch) {
            const a = ansMatch[1].toUpperCase();
            correctIdx = a === 'B' || a === '2' ? 1 : a === 'C' || a === '3' ? 2 : a === 'D' || a === '4' ? 3 : 0;
          }
          const cleanOpts = rawOpts.map((o) => o.replace(/✓/g, '').trim());
          const solMatch = block.match(/Solution\s*:\s*([\s\S]*?)(?=\nQ\d+[\s.:)]|$)/i);
          extracted.push({
            subject: 'GA',
            topic: (m[1] || '').trim(),
            question: (m[2] || '').replace(/\s+/g, ' ').trim(),
            options: cleanOpts,
            correct_index: correctIdx >= 0 ? correctIdx : 0,
            solution_steps: solMatch ? solMatch[1].trim() : '',
            shortcut_tip: `Source: ${file.name}`,
            exam_year: 'CBT-1 2026',
            is_repeated: true,
            repeat_count: 1,
          });
        }
        if (extracted.length === 0) {
          return { items: [], error: `${file.name}: No Q1 / A) B) C) D) questions found` };
        }
        return { items: extracted.map(normalizeRow) };
      }

      return { items: [], error: `${file.name}: Unsupported format (.${ext || '?'})` };
    } catch (e: any) {
      return { items: [], error: `${file.name}: ${e?.message || 'Parse error'}` };
    }
  };

  const handleFilesUpload = async (fileList: FileList) => {
    const files = Array.from(fileList);
    if (files.length === 0) return;

    setVerifiedItems(null);
    setImportMsg(`⏳ Processing ${files.length} file(s)...`);

    const combined: NormalizedQuestion[] = [];
    const failed: string[] = [];
    let okFiles = 0;

    for (let i = 0; i < files.length; i++) {
      const f = files[i];
      if (files.length > 1) {
        setImportMsg(`⏳ Processing file ${i + 1}/${files.length}: ${f.name}...`);
      }
      const { items, error } = await parseSingleFile(f);
      if (error) {
        failed.push(error);
      } else {
        okFiles += 1;
        combined.push(...items);
      }
    }

    if (combined.length === 0) {
      setImportMsg(`❌ ${failed.join(' | ') || 'No questions extracted from selected file(s).'}`);
      return;
    }

    const formatted = JSON.stringify(combined, null, 2);
    setImportText(formatted);
    const checked = validateList(combined);
    setVerifiedItems(checked);

    const errCount = checked.filter((item) => item.errors.length > 0).length;
    const failNote = failed.length > 0 ? ` (${failed.length} failed: ${failed.join('; ')})` : '';
    if (errCount === 0 && failed.length === 0) {
      setImportMsg(`✅ Loaded & verified ${checked.length} question(s) from ${okFiles} file(s)! Review and click "Upload to DB".`);
    } else {
      setImportMsg(`⚠️ Loaded ${checked.length} question(s) from ${okFiles}/${files.length} file(s)${failNote}. ${errCount > 0 ? `${errCount} item(s) have errors.` : 'Review and click "Upload to DB".'}`);
    }
  };

  const broadcastQuizUpdate = (version?: number, added?: number, updatedAt?: string) => {
    const payload = { version: version || Date.now(), added: added || 0, updatedAt: updatedAt || new Date().toISOString() };
    try {
      window.dispatchEvent(new CustomEvent('rrb-quiz-updated', { detail: payload }));
    } catch {}
    try {
      const ch = new BroadcastChannel('rrb_ntpc_quiz_sync');
      ch.postMessage(payload);
      ch.close();
    } catch {}
  };

  const handleUploadVerified = async () => {
    if (!verifiedItems || verifiedItems.length === 0) {
      setImportMsg('❌ Click "Verify Questions" first before uploading.');
      return;
    }

    const hasErrors = verifiedItems.some((item) => item.errors.length > 0);
    if (hasErrors) {
      setImportMsg('❌ Fix or remove questions with errors before uploading.');
      return;
    }

    setUploading(true);
    setImportMsg('⏳ Uploading verified questions to Supabase DB...');
    try {
      const payload = verifiedItems.map((item) => item.data);
      const res = await fetch('/api/study/quiz-questions/bulk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ questions: payload }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data?.ok) {
        broadcastQuizUpdate(data.version, data.added, data.updatedAt);
        setImportMsg(`✅ Uploaded ${data.added} question(s) to DB! All users' dashboards are updated live.`);
        setImportText('');
        setVerifiedItems(null);
      } else {
        setImportMsg(`❌ Upload failed: ${data?.error || data?.message || res.statusText}`);
      }
    } catch (e: any) {
      setImportMsg(`❌ Network error: ${e?.message || 'Could not reach backend server'}`);
    } finally {
      setUploading(false);
    }
  };

  const validCount = verifiedItems ? verifiedItems.filter((i) => i.errors.length === 0).length : 0;
  const errorCount = verifiedItems ? verifiedItems.filter((i) => i.errors.length > 0).length : 0;
  const warnCount = verifiedItems ? verifiedItems.filter((i) => i.errors.length === 0 && i.warnings.length > 0).length : 0;
  const canUpload = Boolean(verifiedItems && verifiedItems.length > 0 && errorCount === 0 && !uploading);

  return (
    <div className="item" style={{ padding: 18, flexDirection: 'column', alignItems: 'flex-start', gap: 12, gridColumn: '1 / -1' }}>
      <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 8 }}>
        <div>
          <div style={{ fontWeight: 700, color: 'var(--text)', fontSize: '0.98rem' }}>
            ⬆️ Manual JSON Question Entry → Verify → Upload to Live DB
          </div>
          <div style={{ fontSize: '0.82rem', color: 'var(--muted)', marginTop: 2 }}>
            Paste or type JSON questions manually, verify them visually, then upload — all users&apos; dashboards update automatically in real time.
          </div>
        </div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <button type="button" className="btn sec" style={{ padding: '5px 10px', fontSize: '0.76rem' }} onClick={() => handleTextChange(SAMPLE_JSON)}>
            📋 Insert Sample
          </button>
          <button type="button" className="btn sec" style={{ padding: '5px 10px', fontSize: '0.76rem' }} onClick={handleFormatJson} disabled={!importText.trim()}>
            ✨ Format JSON
          </button>
          <button
            type="button"
            className="btn sec"
            style={{ padding: '5px 10px', fontSize: '0.76rem' }}
            onClick={() => {
              setImportText('');
              setVerifiedItems(null);
              setImportMsg('');
            }}
            disabled={!importText && !verifiedItems}
          >
            🗑️ Clear
          </button>
        </div>
      </div>

      <textarea
        rows={8}
        value={importText}
        onChange={(e) => handleTextChange(e.target.value)}
        placeholder={SAMPLE_JSON}
        style={{
          width: '100%',
          padding: 12,
          borderRadius: 10,
          border: '1px solid var(--border-strong)',
          background: 'var(--card)',
          color: 'var(--text)',
          fontSize: '0.8rem',
          fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
          lineHeight: 1.45,
          resize: 'vertical',
        }}
      />

      <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', width: '100%' }}>
        <button type="button" className="btn sec" onClick={handleVerify} style={{ borderColor: 'var(--primary)', color: 'var(--primary)' }}>
          🔍 Step 1: Verify Questions
        </button>

        <button
          type="button"
          className="btn"
          onClick={handleUploadVerified}
          disabled={!canUpload}
          style={{ opacity: canUpload ? 1 : 0.5, cursor: canUpload ? 'pointer' : 'not-allowed' }}
        >
          {uploading ? '⏳ Uploading...' : `🚀 Step 2: Upload to DB${validCount > 0 ? ` (${validCount})` : ''}`}
        </button>

        <label className="btn sec" style={{ cursor: 'pointer', fontSize: '0.8rem' }}>
          📁 Load Files (.json / .csv / .xlsx / .pdf / .txt / .md)
          <input
            type="file"
            multiple
            accept=".pdf,.json,.csv,.xlsx,.xls,.txt,.md,application/pdf,application/json,text/csv,text/plain"
            style={{ display: 'none' }}
            onChange={(e) => {
              if (e.target.files && e.target.files.length > 0) {
                handleFilesUpload(e.target.files);
              }
              e.target.value = '';
            }}
          />
        </label>
      </div>

      {importMsg && (
        <div
          style={{
            width: '100%',
            padding: '8px 12px',
            borderRadius: 8,
            fontSize: '0.82rem',
            fontWeight: 600,
            background: importMsg.startsWith('✅')
              ? 'rgba(5, 150, 105, 0.1)'
              : importMsg.startsWith('⚠️')
              ? 'rgba(217, 119, 6, 0.12)'
              : importMsg.startsWith('⏳')
              ? 'var(--primary-soft)'
              : 'rgba(225, 29, 72, 0.1)',
            color: importMsg.startsWith('✅')
              ? '#059669'
              : importMsg.startsWith('⚠️')
              ? 'var(--accent)'
              : importMsg.startsWith('⏳')
              ? 'var(--primary)'
              : '#e11d48',
          }}
        >
          {importMsg}
        </div>
      )}

      {verifiedItems && (
        <div style={{ width: '100%', borderTop: '1px dashed var(--border-strong)', paddingTop: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
            <div style={{ fontWeight: 700, fontSize: '0.88rem', color: 'var(--text)' }}>
              Verification Preview ({verifiedItems.length} total)
            </div>
            <div style={{ display: 'flex', gap: 8, fontSize: '0.76rem', fontWeight: 700 }}>
              <span style={{ padding: '2px 8px', borderRadius: 999, background: 'rgba(5,150,105,0.12)', color: '#059669' }}>
                ✓ Valid: {validCount}
              </span>
              {warnCount > 0 && (
                <span style={{ padding: '2px 8px', borderRadius: 999, background: 'rgba(217,119,6,0.12)', color: 'var(--accent)' }}>
                  ⚠ Warnings: {warnCount}
                </span>
              )}
              {errorCount > 0 && (
                <span style={{ padding: '2px 8px', borderRadius: 999, background: 'rgba(225,29,72,0.12)', color: '#e11d48' }}>
                  ✕ Errors: {errorCount}
                </span>
              )}
            </div>
          </div>

          <div style={{ display: 'grid', gap: 10, maxHeight: 420, overflowY: 'auto', paddingRight: 4 }}>
            {verifiedItems.map((item, idx) => {
              const q = item.data;
              const hasErr = item.errors.length > 0;
              return (
                <div
                  key={idx}
                  style={{
                    padding: 12,
                    borderRadius: 10,
                    background: 'var(--card)',
                    border: `1.5px solid ${hasErr ? '#e11d48' : item.warnings.length > 0 ? 'var(--accent)' : '#059669'}`,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6, marginBottom: 6 }}>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                      <strong style={{ fontSize: '0.82rem', color: 'var(--text)' }}>Q{idx + 1}</strong>
                      <span style={{ fontSize: '0.7rem', fontWeight: 700, padding: '2px 7px', borderRadius: 999, background: 'var(--primary-soft)', color: 'var(--primary)' }}>
                        {q.subject}{q.topic ? ` • ${q.topic}` : ''}
                      </span>
                      <span style={{ fontSize: '0.7rem', fontWeight: 600, padding: '2px 7px', borderRadius: 999, background: 'rgba(217,119,6,0.12)', color: 'var(--accent)' }}>
                        {q.exam_year} ({q.repeat_count}×)
                      </span>
                      {hasErr && (
                        <span style={{ fontSize: '0.7rem', fontWeight: 700, color: '#e11d48' }}>
                          ✕ Invalid
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      className="btn sec"
                      style={{ padding: '2px 8px', fontSize: '0.72rem', color: '#e11d48', borderColor: '#e11d48' }}
                      onClick={() => handleRemovePreviewItem(idx)}
                    >
                      Remove
                    </button>
                  </div>

                  <div style={{ fontSize: '0.86rem', fontWeight: 600, color: 'var(--text)', marginBottom: 8 }}>
                    {q.question || <em style={{ color: '#e11d48' }}>(Empty question)</em>}
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 6, marginBottom: 6 }}>
                    {q.options.map((opt, oIdx) => {
                      const isCorrect = oIdx === q.correct_index;
                      return (
                        <div
                          key={oIdx}
                          style={{
                            fontSize: '0.78rem',
                            padding: '5px 8px',
                            borderRadius: 6,
                            border: `1px solid ${isCorrect ? '#059669' : 'var(--border)'}`,
                            background: isCorrect ? 'rgba(5,150,105,0.12)' : 'var(--card-alt)',
                            color: isCorrect ? '#059669' : 'var(--text-sec)',
                            fontWeight: isCorrect ? 700 : 400,
                          }}
                        >
                          {String.fromCharCode(65 + oIdx)}. {opt} {isCorrect ? '✓' : ''}
                        </div>
                      );
                    })}
                  </div>

                  {q.solution_steps && (
                    <div style={{ fontSize: '0.76rem', color: 'var(--text-sec)', marginTop: 4 }}>
                      <strong>Solution:</strong> {q.solution_steps}
                    </div>
                  )}
                  {q.shortcut_tip && (
                    <div style={{ fontSize: '0.74rem', color: 'var(--accent)', marginTop: 2 }}>
                      <strong>⚡ Tip:</strong> {q.shortcut_tip}
                    </div>
                  )}

                  {item.errors.length > 0 && (
                    <div style={{ marginTop: 6, fontSize: '0.74rem', color: '#e11d48', fontWeight: 600 }}>
                      {item.errors.map((e, i) => (
                        <div key={i}>✕ {e}</div>
                      ))}
                    </div>
                  )}
                  {item.warnings.length > 0 && (
                    <div style={{ marginTop: 4, fontSize: '0.74rem', color: 'var(--accent)' }}>
                      {item.warnings.map((w, i) => (
                        <div key={i}>⚠ {w}</div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
