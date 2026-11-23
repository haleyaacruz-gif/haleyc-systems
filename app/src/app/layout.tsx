import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Problem Tracker — Today-Focused Student Planner',
  description: 'A student-centered task planner to eliminate decision paralysis and break large assignments into steps.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
