import type { Metadata } from 'next';
import { HomePageClient } from './HomePageClient';
import { JsonLd } from '@/components/seo/JsonLd';
import {
  getOrganizationSchema,
  getWebSiteSchema,
  getSoftwareApplicationSchema,
  getFaqSchema,
  HOMEPAGE_FAQS,
  SITE_URL,
} from '@/lib/seo-schemas';

export const metadata: Metadata = {
  title: {
    absolute: 'Sabhijude — Free Women Safety App India | 1-Tap SOS & Live GPS',
  },
  description:
    'Free women and personal safety app in India. Send 1-tap Emergency SOS with live GPS to trusted contacts, trigger realistic fake calls, dial 112/1091/181, and read verified local safety alerts.',
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: 'Sabhijude — Free Women Safety App India | 1-Tap SOS & Live GPS',
    description:
      'One tap sends your live GPS location to people you trust, plus discreet fake calls, 24/7 India helplines (112, 1091, 181, 1930), and verified community safety alerts.',
    url: SITE_URL,
    type: 'website',
  },
};

export default function HomePage() {
  return (
    <>
      <JsonLd data={getOrganizationSchema()} />
      <JsonLd data={getWebSiteSchema()} />
      <JsonLd data={getSoftwareApplicationSchema()} />
      <JsonLd data={getFaqSchema(HOMEPAGE_FAQS)} />
      <HomePageClient />
    </>
  );
}
