import type { Metadata } from 'next';
import { SafetyMapClient } from './SafetyMapClient';
import { JsonLd } from '@/components/seo/JsonLd';
import { getBreadcrumbSchema } from '@/lib/seo-schemas';

export const metadata: Metadata = {
  title: 'Nearby Police Stations, 24/7 Hospitals & Live Safety Map',
  description:
    'Find the nearest police stations, 24/7 hospitals, safe zones, and verified community incident markers around your live location across India.',
  keywords: [
    'nearest police station near me',
    '24/7 hospital near me',
    'women safety map India',
    'safe zones map near me',
  ],
  alternates: {
    canonical: '/map',
  },
  openGraph: {
    title: 'Nearby Police Stations, 24/7 Hospitals & Safety Map | Sabhijude',
    description:
      'Explore nearby police stations, 24/7 hospitals, safe zones, and verified incident markers.',
    url: '/map',
    type: 'website',
  },
};

export default function SafetyMapPage() {
  const breadcrumbs = getBreadcrumbSchema([
    { name: 'Home', item: '/' },
    { name: 'Safety Map', item: '/map' },
  ]);

  return (
    <>
      <JsonLd data={breadcrumbs} />
      <SafetyMapClient />
    </>
  );
}
