import type { Metadata } from 'next';
import localFont from 'next/font/local';
import './globals.css';
import { ErrorBoundary } from '@/components/ErrorBoundary';

const hostGrotesk = localFont({
  src: [
    { path: './fonts/host-grotesk-latin-400-normal.woff2', weight: '400', style: 'normal' },
    { path: './fonts/host-grotesk-latin-500-normal.woff2', weight: '500', style: 'normal' },
  ],
  variable: '--font-host-grotesk',
  display: 'swap',
});

const dmSans = localFont({
  src: [
    { path: './fonts/dm-sans-latin-400-normal.woff2', weight: '400', style: 'normal' },
    { path: './fonts/dm-sans-latin-500-normal.woff2', weight: '500', style: 'normal' },
  ],
  variable: '--font-dm-sans',
  display: 'swap',
});

const jetbrainsMono = localFont({
  src: [
    { path: './fonts/jetbrains-mono-latin-400-normal.woff2', weight: '400', style: 'normal' },
    { path: './fonts/jetbrains-mono-latin-500-normal.woff2', weight: '500', style: 'normal' },
  ],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'SearchEngine — Find what matters. Discover what you need.',
  description:
    'SearchEngine is an intelligent search experience designed to help you discover relevant information across the web. Search with keywords or describe what you are looking for naturally.',
  openGraph: {
    title: 'SearchEngine — Find what matters.',
    description:
      'An intelligent search experience combining keyword matching with meaning-based search.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'SearchEngine — Find what matters.',
    description:
      'Less searching. More discovering. Join the SearchEngine early access waitlist.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${hostGrotesk.variable} ${dmSans.variable} ${jetbrainsMono.variable}`}
    >
      <body
        suppressHydrationWarning
        className="min-h-screen bg-[#08090F] font-body text-[#F2F0EA] antialiased selection:bg-[#305592]/40 selection:text-[#F2F0EA]"
      >
        <ErrorBoundary>{children}</ErrorBoundary>
      </body>
    </html>
  );
}
