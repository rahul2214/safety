import type { Metadata } from 'next';
import { EmergencyClient } from './EmergencyClient';
import { JsonLd } from '@/components/seo/JsonLd';
import { getBreadcrumbSchema, getFaqSchema, getSoftwareApplicationSchema, EMERGENCY_FAQS } from '@/lib/seo-schemas';

export const metadata: Metadata = {
  title: '1-Tap Emergency SOS & Live GPS Alert App (Free)',
  description:
    'Send an instant Emergency SOS alert with live GPS tracking to trusted contacts via SMS & WhatsApp, or dial Police 112 & Women Helpline 1091 in one tap. Free on Android & Web.',
  keywords: [
    'emergency SOS app India',
    '1 tap SOS alert',
    'live GPS emergency sharing',
    'women panic button app',
    'call 112 emergency India',
  ],
  alternates: {
    canonical: '/emergency',
  },
  openGraph: {
    title: '1-Tap Emergency SOS & Live GPS Alert App | Sabhijude',
    description:
      'Send your live GPS location to trusted contacts in one tap, or call Police 112 & Women Helpline 1091 immediately.',
    url: '/emergency',
    type: 'website',
  },
};

export default function EmergencyPage() {
  const breadcrumbs = getBreadcrumbSchema([
    { name: 'Home', item: '/' },
    { name: 'Emergency SOS', item: '/emergency' },
  ]);

  return (
    <>
      <JsonLd data={breadcrumbs} />
      <JsonLd data={getSoftwareApplicationSchema()} />
      <JsonLd data={getFaqSchema(EMERGENCY_FAQS)} />
      <EmergencyClient />
    </>
  );
}
