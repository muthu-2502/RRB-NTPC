'use client';
import React, { useState } from 'react';

interface TopicItem {
  name: string;
  searchQuery?: string;
}

interface Section {
  id: string;
  title: string;
  items: (string | TopicItem)[];
}

interface AdminVideoUrlsTabProps {
  sections: Section[];
  topicYoutubeUrls: Record<string, string>;
  userEmail: string;
  onUrlsUpdated: (urls: Record<string, string>) => void;
}

function extractEmbedUrl(raw: string): string | null {
  const val = raw.trim();
  if (!val) return '';
  const m = val.match(/(?:v=|youtu\.be\/|embed\/)([a-zA-Z0-9_-]{11})/);
  if (!m) return null;
  return `https://www.youtube.com/embed/${m[1]}?autoplay=1`;
}

export default function AdminVideoUrlsTab({
  sections,
  topicYoutubeUrls,
  userEmail,
  onUrlsUpdated,
}: AdminVideoUrlsTabProps) {
  const [filter, setFilter] = useState<'all' | 'added' | 'missing'>('all');
  const [search, setSearch] = useState('');
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<Record<string, string>>({});

  const allTopics = sections.flatMap((sec) =>
    sec.items.map((raw) => {
      const name = typeof raw === 'string' ? raw : raw.name;
      const searchQuery = typeof raw === 'string' ? '' : raw.searchQuery || '';
      const key = `${sec.id}:${name}`;
      return {
        sectionId: sec.id,
        sectionTitle: sec.title,
        name,
        searchQuery,
        key,
        url: topicYoutubeUrls[key] || '',
      };
    })
  );

  const addedCount = allTopics.filter((t) => Boolean(t.url)).length;
  const missingCount = allTopics.length - addedCount;

  const filtered = allTopics.filter((t) => {
    if (filter === 'added' && !t.url) return false;
    if (filter === 'missing' && t.url) return false;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      return t.name.toLowerCase().includes(q) || t.sectionTitle.toLowerCase().includes(q);
    }
    return true;
  });

  const handleSave = async (topicKey: string, rawValue: string) => {
    const embedUrl = extractEmbedUrl(rawValue);
    if (embedUrl === null) {
      setStatusMsg((prev) => ({ ...prev, [topicKey]: '❌ Invalid YouTube link' }));
      return;
    }

    setSavingKey(topicKey);
    setStatusMsg((prev) => ({ ...prev, [topicKey]: '' }));
    try {
      const res = await fetch('/api/study/video-urls', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-email': userEmail || '',
        },
        body: JSON.stringify({ topicKey, url: embedUrl }),
      });
      const data = await res.json();
      if (data?.ok) {
        onUrlsUpdated(data.topic_youtube_urls || {});
        setDrafts((prev) => {
          const next = { ...prev };
          delete next[topicKey];
          return next;
        });
        setStatusMsg((prev) => ({
          ...prev,
          [topicKey]: embedUrl ? '✓ Updated for all users' : '✓ Cleared',
        }));
      } else {
        setStatusMsg((prev) => ({ ...prev, [topicKey]: `❌ ${data?.error || 'Failed'}` }));
      }
    } catch {
      setStatusMsg((prev) => ({ ...prev, [topicKey]: '❌ Network error' }));
    } finally {
      setSavingKey(null);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h4 style={{ margin: 0, color: 'var(--text)' }}>🎬 Global Topic Video URLs (Admin Only)</h4>
          <div style={{ fontSize: '0.8rem', color: 'var(--muted)', marginTop: 4 }}>
            Once updated here, the video link automatically updates for all users.
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <span className="pill">Total: {allTopics.length}</span>
          <span className="pill" style={{ color: '#059669', borderColor: '#059669' }}>✓ Added: {addedCount}</span>
          <span className="pill" style={{ color: '#e11d48', borderColor: '#e11d48' }}>Missing: {missingCount}</span>
        </div>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
        <button className={`btn ${filter === 'all' ? '' : 'sec'}`} onClick={() => setFilter('all')}>
          All ({allTopics.length})
        </button>
        <button className={`btn ${filter === 'missing' ? '' : 'sec'}`} onClick={() => setFilter('missing')}>
          Missing ({missingCount})
        </button>
        <button className={`btn ${filter === 'added' ? '' : 'sec'}`} onClick={() => setFilter('added')}>
          Added ({addedCount})
        </button>
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search topic..."
          style={{
            flex: 1,
            minWidth: 180,
            padding: '8px 12px',
            borderRadius: 8,
            border: '1px solid var(--border-strong)',
            background: 'var(--card-alt)',
            color: 'var(--text)',
            fontSize: '0.82rem',
          }}
        />
      </div>

      <div style={{ display: 'grid', gap: 10 }}>
        {filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 24, color: 'var(--muted)' }}>
            No topics match this filter.
          </div>
        ) : (
          filtered.map((t) => {
            const inputVal = drafts[t.key] !== undefined ? drafts[t.key] : t.url;
            const isSaving = savingKey === t.key;
            return (
              <div
                key={t.key}
                className="item"
                style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'stretch' }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <div>
                    <span style={{ fontWeight: 600, color: 'var(--text)', fontSize: '0.9rem' }}>{t.name}</span>
                    <span style={{ marginLeft: 8, fontSize: '0.75rem', color: 'var(--muted)' }}>{t.sectionTitle}</span>
                  </div>
                  <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                    <span
                      style={{
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        padding: '2px 8px',
                        borderRadius: 999,
                        background: t.url ? 'rgba(16, 185, 129, 0.15)' : 'rgba(225, 29, 72, 0.12)',
                        color: t.url ? '#059669' : '#e11d48',
                      }}
                    >
                      {t.url ? '✓ Added' : 'Missing'}
                    </span>
                    {t.searchQuery && (
                      <button
                        type="button"
                        className="btn sec"
                        style={{ padding: '2px 8px', fontSize: '0.72rem' }}
                        onClick={() =>
                          window.open(
                            `https://www.youtube.com/results?search_query=${encodeURIComponent(t.searchQuery)}`,
                            '_blank',
                            'noopener,noreferrer'
                          )
                        }
                      >
                        🔍 Find
                      </button>
                    )}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <input
                    type="text"
                    value={inputVal}
                    onChange={(e) => setDrafts((prev) => ({ ...prev, [t.key]: e.target.value }))}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleSave(t.key, inputVal);
                    }}
                    placeholder="Paste YouTube link (youtube.com/watch?v=... or youtu.be/...)"
                    style={{
                      flex: 1,
                      minWidth: 220,
                      padding: '8px 10px',
                      borderRadius: 8,
                      border: '1px solid var(--border-strong)',
                      background: 'var(--card-alt)',
                      color: 'var(--text)',
                      fontSize: '0.8rem',
                    }}
                  />
                  <button
                    type="button"
                    className="btn"
                    disabled={isSaving}
                    style={{ fontSize: '0.78rem' }}
                    onClick={() => handleSave(t.key, inputVal)}
                  >
                    {isSaving ? 'Saving...' : t.url ? 'Update' : 'Save'}
                  </button>
                  {t.url && (
                    <button
                      type="button"
                      className="btn sec"
                      disabled={isSaving}
                      style={{ fontSize: '0.78rem', color: '#e11d48', borderColor: '#e11d48' }}
                      onClick={() => handleSave(t.key, '')}
                    >
                      Clear
                    </button>
                  )}
                </div>

                {statusMsg[t.key] && (
                  <div style={{ fontSize: '0.75rem', color: statusMsg[t.key].startsWith('✓') ? '#059669' : '#e11d48' }}>
                    {statusMsg[t.key]}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
