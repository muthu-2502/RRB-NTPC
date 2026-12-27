import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'RRB NTPC – Study Plan & Progress Dashboard',
  description: 'Next.js + NestJS RRB NTPC Study Plan & Progress Tracker',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ta">
      <body>{children}</body>
    </html>
  );
}
