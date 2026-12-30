'use client';
import React, { useEffect, useState } from 'react';

export default function AnalogClock() {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  if (!now) return null;

  const seconds = now.getSeconds();
  const minutes = now.getMinutes();
  const hours = now.getHours();

  const secDeg = seconds * 6;
  const minDeg = minutes * 6 + seconds * 0.1;
  const hourDeg = (hours % 12) * 30 + minutes * 0.5;

  const time12 = now.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  }).toUpperCase();

  const dateStr = now.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        padding: '16px 10px',
        marginBottom: 14,
        borderRadius: 14,
        background: 'var(--card-alt)',
        border: '1px solid var(--border)',
      }}
    >
      <svg width="136" height="136" viewBox="0 0 120 120" aria-label="Analog Clock">
        <circle cx="60" cy="60" r="55" fill="var(--card)" stroke="var(--primary)" strokeWidth="3" />
        {[...Array(12)].map((_, i) => {
          const angle = (i * 30 * Math.PI) / 180;
          const x1 = 60 + Math.sin(angle) * 46;
          const y1 = 60 - Math.cos(angle) * 46;
          const x2 = 60 + Math.sin(angle) * 51;
          const y2 = 60 - Math.cos(angle) * 51;
          return (
            <line
              key={i}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={i % 3 === 0 ? 'var(--primary)' : 'var(--muted)'}
              strokeWidth={i % 3 === 0 ? '2.5' : '1.4'}
              strokeLinecap="round"
            />
          );
        })}
        {/* Hour hand */}
        <line
          x1="60"
          y1="60"
          x2="60"
          y2="34"
          stroke="var(--text)"
          strokeWidth="3.5"
          strokeLinecap="round"
          transform={`rotate(${hourDeg} 60 60)`}
        />
        {/* Minute hand */}
        <line
          x1="60"
          y1="60"
          x2="60"
          y2="24"
          stroke="var(--primary)"
          strokeWidth="2.5"
          strokeLinecap="round"
          transform={`rotate(${minDeg} 60 60)`}
        />
        {/* Second hand */}
        <line
          x1="60"
          y1="66"
          x2="60"
          y2="18"
          stroke="var(--accent)"
          strokeWidth="1.4"
          strokeLinecap="round"
          transform={`rotate(${secDeg} 60 60)`}
        />
        <circle cx="60" cy="60" r="3.6" fill="var(--accent)" />
      </svg>

      <div style={{ marginTop: 10, fontSize: '0.98rem', fontWeight: 700, color: 'var(--text)', letterSpacing: '0.03em' }}>
        {time12}
      </div>
      <div style={{ fontSize: '0.76rem', color: 'var(--muted)', marginTop: 2, fontWeight: 500 }}>
        {dateStr}
      </div>
    </div>
  );
}
