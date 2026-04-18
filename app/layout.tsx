import type { Metadata } from 'next';
import { Geist } from 'next/font/google';
import './globals.css';

const geist = Geist({ subsets: ['latin'], variable: '--font-geist' });

export const metadata: Metadata = {
  title: 'Melody — Hire Musicians',
  description: 'Discover and book talented musicians for any occasion.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${geist.variable} h-full`}>
      <body className="min-h-full bg-bg-primary text-text-primary antialiased font-[var(--font-geist)]">
        {children}
      </body>
    </html>
  );
}
