import type { Metadata } from 'next';
import { ResourcesClient } from './ResourcesClient';
import { JsonLd } from '@/components/seo/JsonLd';
import { getBreadcrumbSchema, getArticleSchema } from '@/lib/seo-schemas';
import { RESOURCES_DATA } from '@/lib/resources-data';

export const metadata: Metadata = {
  title: 'Women Safety Guides, POSH Act 2013 & BNS Legal Rights India',
  description:
    'Step-by-step safety & legal guides for India: POSH Act 2013 workplace harassment rights, Bharatiya Nyaya Sanhita (BNS) protections, Zero FIR rules, UGC anti-ragging & cyber safety.',
  keywords: [
    'POSH Act 2013 guide India',
    'women legal rights India BNS',
    'Zero FIR women rights',
    'UGC anti ragging helpline',
    'cyber harassment reporting India',
  ],
  alternates: {
    canonical: '/resources',
  },
  openGraph: {
    title: 'Women Safety Guides, POSH Act 2013 & BNS Legal Rights | Sabhijude',
    description:
      'Verified legal and personal safety guides covering POSH Act 2013, BNS criminal safety laws, Zero FIR, campus anti-ragging, and cyber safety in India.',
    url: '/resources',
    type: 'article',
  },
};

export default function ResourcesPage() {
  const breadcrumbs = getBreadcrumbSchema([
    { name: 'Home', item: '/' },
    { name: 'Safety Guides', item: '/resources' },
  ]);

  const articleSchemas = RESOURCES_DATA.map((guide) =>
    getArticleSchema({
      title: guide.title,
      description: guide.summary,
      url: `/resources#${guide.id}`,
      category: guide.category,
    })
  );

  return (
    <>
      <JsonLd data={breadcrumbs} />
      {articleSchemas.map((schema, i) => (
        <JsonLd key={i} data={schema} />
      ))}
      <ResourcesClient />
    </>
  );
}
