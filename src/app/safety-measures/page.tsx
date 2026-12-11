import type { Metadata } from 'next';
import { SafetyMeasuresClient } from './SafetyMeasuresClient';
import { JsonLd } from '@/components/seo/JsonLd';
import { getBreadcrumbSchema, getFaqSchema, HELPLINE_FAQS } from '@/lib/seo-schemas';

export const metadata: Metadata = {
  title: 'India Emergency Helpline Numbers (112, 1091, 181, 1930) & Safety Guide',
  description:
    'Verified 24/7 toll-free India emergency helpline numbers: Police 112, Women Helpline 1091, Women in Distress 181, Childline 1098, Cyber Crime 1930 — with one-tap calling and safety steps.',
  keywords: [
    'women helpline number India',
    'emergency helpline numbers India',
    '1091 women helpline',
    '181 women distress helpline',
    '1930 cyber crime helpline',
    '112 emergency number India',
    '1098 childline India',
  ],
  alternates: {
    canonical: '/safety-measures',
  },
  openGraph: {
    title: 'India Emergency Helpline Numbers (112, 1091, 181, 1930) | Sabhijude',
    description:
      'Official 24/7 toll-free emergency helplines in India with one-tap calling and practical personal safety steps.',
    url: '/safety-measures',
    type: 'website',
  },
};

export default function SafetyMeasuresPage() {
  const breadcrumbs = getBreadcrumbSchema([
    { name: 'Home', item: '/' },
    { name: 'Safety Measures & Helplines', item: '/safety-measures' },
  ]);

  return (
    <>
      <JsonLd data={breadcrumbs} />
      <JsonLd data={getFaqSchema(HELPLINE_FAQS)} />
      <SafetyMeasuresClient />
    </>
  );
}
