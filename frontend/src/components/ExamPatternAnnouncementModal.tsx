'use client';
import React, { useEffect, useState } from 'react';

interface CustomAnnouncement {
  title: string;
  subtitle: string;
  body: string;
  pdfDataUrl?: string;
  pdfName?: string;
  updatedAt: string;
}

const STORAGE_KEY = 'rrb_ntpc_custom_announcement';

interface Props {
  open?: boolean;
  onClose?: () => void;
  autoOpenOnMount?: boolean;
}

export default function ExamPatternAnnouncementModal({ open: controlledOpen, onClose, autoOpenOnMount = true }: Props) {
  const [internalOpen, setInternalOpen] = useState(autoOpenOnMount);
  const [mode, setMode] = useState<'preview' | 'edit' | 'history'>('preview');
  const [custom, setCustom] = useState<CustomAnnouncement | null>(null);
  const [history, setHistory] = useState<Array<CustomAnnouncement & { id?: number; postedBy?: string }>>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  const [draftTitle, setDraftTitle] = useState('');
  const [draftSubtitle, setDraftSubtitle] = useState('');
  const [draftBody, setDraftBody] = useState('');
  const [draftPdfDataUrl, setDraftPdfDataUrl] = useState('');
  const [draftPdfName, setDraftPdfName] = useState('');
  const [draftPdfBlobUrl, setDraftPdfBlobUrl] = useState('');
  const [customPdfBlobUrl, setCustomPdfBlobUrl] = useState('');
  const [posting, setPosting] = useState(false);
  const [msg, setMsg] = useState('');

  const dataUrlToBlobUrl = (dataUrl: string) => {
    try {
      const [header, base64] = dataUrl.split(',');
      const mime = header?.match(/:(.*?);/)?.[1] || 'application/pdf';
      const binary = atob(base64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
      const blob = new Blob([bytes], { type: mime });
      return URL.createObjectURL(blob);
    } catch {
      return '';
    }
  };

  useEffect(() => {
    if (!draftPdfDataUrl) {
      setDraftPdfBlobUrl('');
      return;
    }
    const url = dataUrlToBlobUrl(draftPdfDataUrl);
    setDraftPdfBlobUrl(url);
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [draftPdfDataUrl]);

  useEffect(() => {
    if (!custom?.pdfDataUrl) {
      setCustomPdfBlobUrl('');
      return;
    }
    const url = dataUrlToBlobUrl(custom.pdfDataUrl);
    setCustomPdfBlobUrl(url);
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [custom?.pdfDataUrl]);

  const isOpen = controlledOpen !== undefined ? controlledOpen : internalOpen;

  useEffect(() => {
    fetch('/api/study/announcement')
      .then((r) => r.json())
      .then((data) => {
        if (data?.announcement) {
          const parsed: CustomAnnouncement = data.announcement;
          setCustom(parsed);
          setDraftTitle(parsed.title || '');
          setDraftSubtitle(parsed.subtitle || '');
          setDraftBody(parsed.body || '');
          setDraftPdfDataUrl(parsed.pdfDataUrl || '');
          setDraftPdfName(parsed.pdfName || '');
          return;
        }
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed: CustomAnnouncement = JSON.parse(saved);
          setCustom(parsed);
          setDraftTitle(parsed.title || '');
          setDraftSubtitle(parsed.subtitle || '');
          setDraftBody(parsed.body || '');
          setDraftPdfDataUrl(parsed.pdfDataUrl || '');
          setDraftPdfName(parsed.pdfName || '');
        }
      })
      .catch(() => {});
  }, []);

  const loadHistory = async () => {
    setLoadingHistory(true);
    try {
      const res = await fetch('/api/study/announcement-history');
      const data = await res.json();
      setHistory(Array.isArray(data?.history) ? data.history : []);
    } catch {
      setHistory([]);
    } finally {
      setLoadingHistory(false);
    }
  };

  const handleRepost = async (item: CustomAnnouncement) => {
    setPosting(true);
    setMsg('');
    try {
      const next: CustomAnnouncement = {
        title: item.title,
        subtitle: item.subtitle,
        body: item.body,
        pdfDataUrl: item.pdfDataUrl,
        pdfName: item.pdfName,
        updatedAt: new Date().toLocaleString('en-IN'),
      };
      const userEmail = typeof window !== 'undefined' ? localStorage.getItem('rrb_ntpc_email') || '' : '';
      const res = await fetch('/api/study/announcement', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-email': userEmail,
        },
        body: JSON.stringify({ announcement: next }),
      });
      const data = await res.json();
      if (!data?.ok) {
        setMsg(`❌ ${data?.error || 'Failed to repost announcement'}`);
        return;
      }
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {}
      setCustom(next);
      setMode('preview');
      setMsg(`✅ Reposted "${item.title}" to all users!`);
    } catch {
      setMsg('❌ Network error while reposting.');
    } finally {
      setPosting(false);
    }
  };

  const handleClose = () => {
    if (onClose) onClose();
    else setInternalOpen(false);
    setMode('preview');
    setMsg('');
  };

  const handleFileUpload = (file: File) => {
    setMsg('');
    const lower = file.name.toLowerCase();
    if (lower.endsWith('.pdf') || file.type === 'application/pdf') {
      const reader = new FileReader();
      reader.onload = (ev) => {
        const dataUrl = String(ev.target?.result || '');
        setDraftPdfDataUrl(dataUrl);
        setDraftPdfName(file.name);
        if (!draftTitle.trim()) {
          setDraftTitle(file.name.replace(/\.pdf$/i, '').replace(/[-_]+/g, ' '));
        }
        if (!draftSubtitle.trim()) {
          setDraftSubtitle('Official PDF Announcement');
        }
        setMsg(`✅ PDF loaded: ${file.name}. Check preview below and click "Post to All Users".`);
      };
      reader.readAsDataURL(file);
      return;
    }

    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = String(ev.target?.result || '');
      if (lower.endsWith('.json')) {
        try {
          const parsed = JSON.parse(text);
          setDraftTitle(String(parsed.title || file.name));
          setDraftSubtitle(String(parsed.subtitle || ''));
          setDraftBody(String(parsed.body || parsed.content || text));
          setMsg(`✅ Loaded announcement from ${file.name}. Click "Post to All Users" to publish.`);
        } catch {
          setMsg('❌ Invalid JSON file.');
        }
      } else {
        setDraftTitle(file.name.replace(/\.(txt|md)$/i, ''));
        setDraftSubtitle('Uploaded Announcement');
        setDraftBody(text);
        setMsg(`✅ Loaded text from ${file.name}. Click "Post to All Users" to publish.`);
      }
    };
    reader.readAsText(file);
  };

  const handleSave = async () => {
    if (!draftTitle.trim() && !draftBody.trim() && !draftPdfDataUrl) {
      setMsg('❌ Please enter a title, message, or upload a PDF.');
      return;
    }
    const next: CustomAnnouncement = {
      title: draftTitle.trim() || 'Announcement',
      subtitle: draftSubtitle.trim(),
      body: draftBody.trim(),
      pdfDataUrl: draftPdfDataUrl || undefined,
      pdfName: draftPdfName || undefined,
      updatedAt: new Date().toLocaleString('en-IN'),
    };
    setPosting(true);
    try {
      const userEmail = typeof window !== 'undefined' ? localStorage.getItem('rrb_ntpc_email') || '' : '';
      const res = await fetch('/api/study/announcement', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-email': userEmail,
        },
        body: JSON.stringify({ announcement: next }),
      });
      const data = await res.json();
      if (!data?.ok) {
        setMsg(`❌ ${data?.error || 'Failed to post announcement'}`);
        return;
      }
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {}
      setCustom(next);
      setMode('preview');
      setMsg('✅ Announcement posted & shared with all users!');
    } catch {
      setMsg('❌ Network error while posting announcement.');
    } finally {
      setPosting(false);
    }
  };

  const handleResetDefault = async () => {
    try {
      const userEmail = typeof window !== 'undefined' ? localStorage.getItem('rrb_ntpc_email') || '' : '';
      await fetch('/api/study/announcement', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-email': userEmail,
        },
        body: JSON.stringify({ announcement: null }),
      });
    } catch {}
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {}
    setCustom(null);
    setDraftTitle('');
    setDraftSubtitle('');
    setDraftBody('');
    setDraftPdfDataUrl('');
    setDraftPdfName('');
    setMode('preview');
    setMsg('✅ Reset to default RRB NTPC Exam Pattern announcement.');
  };

  if (!isOpen) return null;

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
        {/* Top bar */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, marginBottom: 14 }}>
          <div>
            <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.06em', display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <span>📢 Announcement</span>
              {custom && (
                <span style={{ fontSize: '0.68rem', padding: '2px 8px', borderRadius: 999, background: 'rgba(16, 185, 129, 0.15)', color: '#059669', textTransform: 'none', letterSpacing: 0 }}>
                  ✓ Saved in DB (Live)
                </span>
              )}
            </div>
            <h2 style={{ margin: '4px 0 4px 0', fontSize: '1.2rem', color: 'var(--text)' }}>
              {custom ? custom.title : 'RRB NTPC Graduate CBT 1 Exam Pattern 2026'}
            </h2>
            <div style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>
              {custom
                ? `${custom.subtitle || 'Custom Announcement'}${custom.updatedAt ? ` · Updated ${custom.updatedAt}` : ''}`
                : 'Practise each paper within the actual exam duration.'}
            </div>
          </div>
          <button
            type="button"
            className="btn sec"
            style={{ padding: '5px 10px', fontSize: '0.8rem' }}
            onClick={handleClose}
          >
            ✕
          </button>
        </div>

        {/* Mode switch */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 14, flexWrap: 'wrap' }}>
          <button
            type="button"
            className={`btn ${mode === 'preview' ? '' : 'sec'}`}
            style={{ padding: '5px 12px', fontSize: '0.78rem' }}
            onClick={() => setMode('preview')}
          >
            👁️ Preview
          </button>
          <button
            type="button"
            className={`btn ${mode === 'edit' ? '' : 'sec'}`}
            style={{ padding: '5px 12px', fontSize: '0.78rem' }}
            onClick={() => setMode('edit')}
          >
            ⬆️ Upload / Edit Announcement
          </button>
          <button
            type="button"
            className={`btn ${mode === 'history' ? '' : 'sec'}`}
            style={{ padding: '5px 12px', fontSize: '0.78rem' }}
            onClick={() => {
              setMode('history');
              loadHistory();
            }}
          >
            📜 History
          </button>
          {custom && (
            <button
              type="button"
              className="btn sec"
              style={{ padding: '5px 12px', fontSize: '0.78rem', marginLeft: 'auto' }}
              onClick={handleResetDefault}
            >
              Reset to Default
            </button>
          )}
        </div>

        {msg && (
          <div style={{ marginBottom: 12, padding: '8px 12px', borderRadius: 8, background: 'var(--card-alt)', border: '1px solid var(--border)', fontSize: '0.8rem', fontWeight: 600, color: msg.startsWith('✅') ? '#059669' : '#e11d48' }}>
            {msg}
          </div>
        )}

        {mode === 'history' ? (
          <div style={{ display: 'grid', gap: 10 }}>
            {loadingHistory ? (
              <div style={{ textAlign: 'center', padding: 24, color: 'var(--muted)' }}>Loading history...</div>
            ) : history.length === 0 ? (
              <div style={{ textAlign: 'center', padding: 24, color: 'var(--muted)' }}>
                No posted announcements yet. Post an announcement to see it in history!
              </div>
            ) : (
              history.map((item, idx) => (
                <div
                  key={item.id || idx}
                  className="item"
                  style={{ padding: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}
                >
                  <div style={{ flex: 1, minWidth: 200 }}>
                    <div style={{ fontWeight: 700, color: 'var(--text)', fontSize: '0.92rem' }}>
                      {item.title}
                      {item.pdfName && (
                        <span style={{ marginLeft: 8, fontSize: '0.7rem', padding: '2px 7px', borderRadius: 999, background: 'rgba(14, 165, 233, 0.14)', color: '#0284c7' }}>
                          📄 PDF
                        </span>
                      )}
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--muted)', marginTop: 2 }}>
                      {item.subtitle ? `${item.subtitle} · ` : ''}{item.updatedAt}{item.postedBy ? ` · by ${item.postedBy}` : ''}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                    <button
                      type="button"
                      className="btn sec"
                      style={{ fontSize: '0.76rem', padding: '5px 12px' }}
                      onClick={() => {
                        setCustom(item);
                        setMode('preview');
                      }}
                    >
                      👁️ View
                    </button>
                    <button
                      type="button"
                      className="btn"
                      disabled={posting}
                      style={{ fontSize: '0.76rem', padding: '5px 12px' }}
                      onClick={() => handleRepost(item)}
                    >
                      🔁 Repost
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        ) : mode === 'edit' ? (
          <div style={{ display: 'grid', gap: 10 }}>
            <div>
              <label style={{ fontSize: '0.78rem', color: 'var(--muted)', display: 'block', marginBottom: 4 }}>Title</label>
              <input
                type="text"
                value={draftTitle}
                onChange={(e) => setDraftTitle(e.target.value)}
                placeholder="e.g., RRB NTPC CBT-2 Exam Date Announced"
                style={{ width: '100%', padding: '9px 12px', borderRadius: 8, border: '1px solid var(--border-strong)', background: 'var(--card-alt)', color: 'var(--text)', fontSize: '0.86rem' }}
              />
            </div>
            <div>
              <label style={{ fontSize: '0.78rem', color: 'var(--muted)', display: 'block', marginBottom: 4 }}>Subtitle (optional)</label>
              <input
                type="text"
                value={draftSubtitle}
                onChange={(e) => setDraftSubtitle(e.target.value)}
                placeholder="e.g., Important update for all candidates"
                style={{ width: '100%', padding: '9px 12px', borderRadius: 8, border: '1px solid var(--border-strong)', background: 'var(--card-alt)', color: 'var(--text)', fontSize: '0.86rem' }}
              />
            </div>
            <div>
              <label style={{ fontSize: '0.78rem', color: 'var(--muted)', display: 'block', marginBottom: 4 }}>Announcement Content</label>
              <textarea
                rows={7}
                value={draftBody}
                onChange={(e) => setDraftBody(e.target.value)}
                placeholder="Write or paste the announcement details here..."
                style={{ width: '100%', padding: '9px 12px', borderRadius: 8, border: '1px solid var(--border-strong)', background: 'var(--card-alt)', color: 'var(--text)', fontSize: '0.86rem', resize: 'vertical' }}
              />
            </div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', marginTop: 4 }}>
              <button type="button" className="btn" onClick={handleSave} disabled={posting}>
                {posting ? 'Posting...' : '📢 Post to All Users'}
              </button>
              <label className="btn sec" style={{ cursor: 'pointer', fontSize: '0.8rem' }}>
                📄 Upload PDF
                <input
                  type="file"
                  accept=".pdf,application/pdf"
                  style={{ display: 'none' }}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleFileUpload(file);
                    e.target.value = '';
                  }}
                />
              </label>
              <label className="btn sec" style={{ cursor: 'pointer', fontSize: '0.8rem' }}>
                📁 Upload .txt / .md / .json
                <input
                  type="file"
                  accept=".txt,.md,.json,text/plain,application/json"
                  style={{ display: 'none' }}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleFileUpload(file);
                    e.target.value = '';
                  }}
                />
              </label>
              {draftPdfDataUrl && (
                <button
                  type="button"
                  className="btn sec"
                  style={{ fontSize: '0.78rem', color: '#e11d48', borderColor: '#e11d48' }}
                  onClick={() => { setDraftPdfDataUrl(''); setDraftPdfName(''); }}
                >
                  Remove PDF
                </button>
              )}
            </div>
            {draftPdfBlobUrl && (
              <div style={{ marginTop: 8 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6, flexWrap: 'wrap', gap: 8 }}>
                  <div style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text)' }}>
                    👁️ PDF Preview: {draftPdfName || 'Uploaded PDF'}
                  </div>
                  <a
                    href={draftPdfBlobUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn sec"
                    style={{ fontSize: '0.74rem', textDecoration: 'none', padding: '4px 10px' }}
                  >
                    ↗ Open in New Tab
                  </a>
                </div>
                <object
                  data={draftPdfBlobUrl}
                  type="application/pdf"
                  style={{ width: '100%', height: 420, border: '1px solid var(--border-strong)', borderRadius: 10, background: '#fff' }}
                >
                  <iframe
                    src={draftPdfBlobUrl}
                    title="PDF Preview"
                    style={{ width: '100%', height: 420, border: 0 }}
                  />
                </object>
              </div>
            )}
          </div>
        ) : custom ? (
          <div style={{ display: 'grid', gap: 12 }}>
            {custom.body && (
              <div style={{ padding: 16, borderRadius: 12, background: 'var(--card-alt)', border: '1px solid var(--border)', whiteSpace: 'pre-wrap', fontSize: '0.9rem', color: 'var(--text)', lineHeight: 1.65 }}>
                {custom.body}
              </div>
            )}
            {custom.pdfDataUrl && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, flexWrap: 'wrap', gap: 8 }}>
                  <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text)' }}>
                    📄 {custom.pdfName || 'Announcement.pdf'}
                  </div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    {customPdfBlobUrl && (
                      <a
                        href={customPdfBlobUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn sec"
                        style={{ fontSize: '0.76rem', textDecoration: 'none', padding: '4px 10px' }}
                      >
                        ↗ Open in New Tab
                      </a>
                    )}
                    <a
                      href={custom.pdfDataUrl}
                      download={custom.pdfName || 'Announcement.pdf'}
                      className="btn sec"
                      style={{ fontSize: '0.76rem', textDecoration: 'none', padding: '4px 10px' }}
                    >
                      ⬇️ Download PDF
                    </a>
                  </div>
                </div>
                {customPdfBlobUrl && (
                  <object
                    data={customPdfBlobUrl}
                    type="application/pdf"
                    style={{ width: '100%', height: 480, border: '1px solid var(--border-strong)', borderRadius: 10, background: '#fff' }}
                  >
                    <iframe
                      src={customPdfBlobUrl}
                      title={custom.pdfName || 'Announcement PDF'}
                      style={{ width: '100%', height: 480, border: 0 }}
                    />
                  </object>
                )}
              </div>
            )}
          </div>
        ) : (
          <>
            {/* Default Exam Pattern Stats */}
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
                {[['History', '7–8'], ['Geography', '6'], ['Polity', '4'], ['Biology', '4'], ['Static GK', '3']].map(([t, m]) => (
                  <div key={t} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', padding: '3px 0' }}>
                    <span>{t}</span><strong>{m}</strong>
                  </div>
                ))}
              </div>
              <div style={{ padding: 12, borderRadius: 10, background: 'var(--card-alt)', border: '1px solid var(--border)', borderTop: '3px solid var(--maths)' }}>
                <div style={{ fontWeight: 700, fontSize: '0.88rem', color: 'var(--maths)' }}>Mathematics</div>
                <div style={{ fontSize: '0.7rem', color: 'var(--muted)', marginBottom: 8 }}>Indicative marks</div>
                {[['Profit & Loss', '3–4'], ['Data Interpretation', '3–4'], ['Speed, Time & Distance', '3–4'], ['Interest', '2–3'], ['Number System', '2–3']].map(([t, m]) => (
                  <div key={t} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', padding: '3px 0' }}>
                    <span>{t}</span><strong>{m}</strong>
                  </div>
                ))}
              </div>
              <div style={{ padding: 12, borderRadius: 10, background: 'var(--card-alt)', border: '1px solid var(--border)', borderTop: '3px solid var(--reasoning)' }}>
                <div style={{ fontWeight: 700, fontSize: '0.88rem', color: 'var(--reasoning)' }}>Reasoning</div>
                <div style={{ fontSize: '0.7rem', color: 'var(--muted)', marginBottom: 8 }}>Indicative marks</div>
                {[['Coding-Decoding', '3–4'], ['Venn Diagrams', '3–4'], ['Puzzles', '3'], ['Logical Word Arrangement', '3'], ['Order & Ranking', '2–3']].map(([t, m]) => (
                  <div key={t} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', padding: '3px 0' }}>
                    <span>{t}</span><strong>{m}</strong>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        <div style={{ marginTop: 18, display: 'flex', justifyContent: 'flex-end' }}>
          <button type="button" className="btn" onClick={handleClose}>
            Got it — Start Studying
          </button>
        </div>
      </div>
    </div>
  );
}
