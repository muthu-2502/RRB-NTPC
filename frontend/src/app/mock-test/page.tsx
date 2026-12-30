'use client';
import React from 'react';
import Link from 'next/link';
import MockTestPanel from '../../components/MockTestPanel';

export default function MockTestPage() {
  return (
    <div style={{ maxWidth: 1200, margin: '24px auto', padding: '0 20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 10 }}>
        <div>
          <strong style={{ fontSize: '1.1rem', color: 'var(--text)' }}>RRB NTPC CBT-1 Mock Test</strong>
          <div style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>Standalone Exam Route (`/mock-test`)</div>
        </div>
        <Link href="/?tab=dashboard" className="btn sec" style={{ textDecoration: 'none' }}>
          ← Back to Dashboard
        </Link>
      </div>
      <MockTestPanel />
    </div>
  );
}
