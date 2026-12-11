import type { Metadata } from 'next';
import { FeedClient } from './FeedClient';
import { JsonLd } from '@/components/seo/JsonLd';
import { getBreadcrumbSchema } from '@/lib/seo-schemas';

export const metadata: Metadata = {
  title: 'Live Community Safety Feed & Verified Local Alerts',
  description:
    'Read real-time, verified women and community safety reports, unsafe-area alerts, and practical peer solutions across India. Filter by category, city, and severity.',
  alternates: {
    canonical: '/feed',
  },
  openGraph: {
    title: 'Live Community Safety Feed & Verified Local Alerts | Sabhijude',
    description:
      'Real-time, verified community safety reports and local alerts to help you stay informed and travel safely.',
    url: '/feed',
    type: 'website',
  },
};

export default function FeedPage() {
  const breadcrumbs = getBreadcrumbSchema([
    { name: 'Home', item: '/' },
    { name: 'Community Safety Feed', item: '/feed' },
  ]);

  return (
    <>
      <JsonLd data={breadcrumbs} />
      <FeedClient />
    </>
  );
}
