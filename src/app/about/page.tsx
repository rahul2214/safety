import type { Metadata } from 'next';
import { AboutPageClient } from './AboutPageClient';
import { JsonLd } from '@/components/seo/JsonLd';
import { getBreadcrumbSchema, getFaqSchema } from '@/lib/seo-schemas';
import { FAQ_LIST } from '@/lib/about-data';

export const metadata: Metadata = {
  title: 'About Sabhijude — Privacy-First Women & Community Safety Mission',
  description:
    'Learn how Sabhijude protects women, students, and communities across India with free 1-tap SOS, live GPS sharing, discreet fake calls, and privacy-first anonymous reporting.',
  alternates: {
    canonical: '/about',
  },
  openGraph: {
    title: 'About Sabhijude — Privacy-First Personal & Community Safety',
    description:
      'A privacy-first personal safety network delivering rapid emergency SOS alerts, live location sharing, and discreet protection for everyone.',
    url: '/about',
    type: 'website',
  },
};

export default function AboutPage() {
  const breadcrumbs = getBreadcrumbSchema([
    { name: 'Home', item: '/' },
    { name: 'About', item: '/about' },
  ]);

  const faqSchema = getFaqSchema(FAQ_LIST);

  return (
    <>
      <JsonLd data={breadcrumbs} />
      <JsonLd data={faqSchema} />
      <AboutPageClient />
    </>
  );
}
