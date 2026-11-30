import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import { MessProvider } from '@/context/MessContext';
import { AppShell } from '@/components/AppShell';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const instant = false;

export const metadata: Metadata = {
  title: 'মেস ম্যানেজার | ডিজিটাল মেস হিসাব',
  description:
    'বাংলাদেশের ছোট মেসের জন্য সহজ ও আধুনিক মিল, বাজার, জমা এবং খরচের হিসাব ব্যবস্থাপনা।',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="bn"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-slate-50 text-slate-900">
        <MessProvider>
          <Suspense fallback={null}>
            <AppShell>{children}</AppShell>
          </Suspense>
        </MessProvider>
      </body>
    </html>
  );
}
