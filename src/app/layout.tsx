import React from 'react';
import type { Metadata, Viewport } from 'next';
import { Inter, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { ClientProviders } from '@/components/ClientProviders';
import { GoogleAnalytics } from '@/components/seo/GoogleAnalytics';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-plus-jakarta-sans',
  display: 'swap',
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#1e3a8a',
};

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ||
      (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'https://sabhijude.veltria.in')
  ),
  title: {
    default: 'Sabhijude — Free Women Safety App India | 1-Tap SOS & Live GPS',
    template: '%s | Sabhijude',
  },
  description:
    'Free women and personal safety app for India: 1-tap Emergency SOS with live GPS location sharing, realistic fake calls, 112/1091/181/1930 helplines, anonymous incident alerts & urgent blood requests.',
  keywords: [
    'women safety app India',
    'personal safety app',
    'emergency SOS app India',
    'free SOS app',
    'live GPS location sharing app',
    'fake call safety app',
    'women helpline number India 1091',
    '112 emergency app India',
    'cyber crime helpline 1930',
    'POSH Act 2013 guide',
    'college anti-ragging helpline',
    'campus safety platform India',
    'urgent blood request near me',
    'blood donor finder India',
    'anonymous safety reporting',
  ],
  authors: [{ name: 'Sabhijude Safety Team', url: 'https://sabhijude.veltria.in' }],
  creator: 'Sabhijude',
  publisher: 'Sabhijude',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
    ? { verification: { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION } }
    : {}),
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: '/',
    siteName: 'Sabhijude',
    title: 'Sabhijude — Free Women Safety App India | 1-Tap SOS & Live GPS',
    description:
      'Free 1-tap Emergency SOS with live GPS location sharing, discreet fake call exits, 24/7 India helplines (112, 1091, 181, 1930), and community safety alerts.',
    images: [
      {
        url: '/opengraph-image',
        width: 1200,
        height: 630,
        alt: 'Sabhijude — Free Women & Personal Safety App India',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Sabhijude — Free Women Safety App India | 1-Tap SOS & Live GPS',
    description:
      'Free 1-tap Emergency SOS with live GPS location sharing, discreet fake calls, India emergency helplines, and verified safety alerts.',
    images: ['/opengraph-image'],
  },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
      { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
      { url: '/favicon-48x48.png', sizes: '48x48', type: 'image/png' },
    ],
    apple: [
      { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  },
  manifest: '/manifest.json',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${plusJakartaSans.variable}`}>
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased selection:bg-blue-100 selection:text-blue-900">
        <GoogleAnalytics />
        <ClientProviders>{children}</ClientProviders>
      </body>
    </html>
  );
}
