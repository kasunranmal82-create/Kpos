import type { Metadata } from 'next';
import { Inter, Noto_Sans_Sinhala } from 'next/font/google';
import './globals.css';
import { I18nProvider } from '@/lib/i18n';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const notoSinhala = Noto_Sans_Sinhala({
  subsets: ['sinhala'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sinhala',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'K POS | Next-Level Bilingual POS System for Sri Lanka',
  description:
    'K POS - Fast, animated, English & Sinhala multi-tenant Cloud + Offline-Resilient POS system designed for 2,000+ Sri Lankan retail shops, supermarkets, pharmacies, and restaurants.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${notoSinhala.variable}`}>
      <body className="font-sans min-h-screen bg-slate-950 text-slate-100">
        <I18nProvider>{children}</I18nProvider>
      </body>
    </html>
  );
}
