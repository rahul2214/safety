import type { Metadata } from 'next';
import { OrganizationRequestClient } from './OrganizationRequestClient';
import { JsonLd } from '@/components/seo/JsonLd';
import { getBreadcrumbSchema } from '@/lib/seo-schemas';

export const metadata: Metadata = {
  title: 'Campus & Workplace Safety Command Platform for Colleges & Companies',
  description:
    'Equip your university, college, or corporate office with live SOS dispatch consoles, anonymous incident reporting, campus emergency broadcasts & POSH safety compliance.',
  keywords: [
    'campus safety software India',
    'college security SOS platform',
    'workplace safety platform POSH',
    'university emergency broadcast system',
  ],
  alternates: {
    canonical: '/organization-request',
  },
  openGraph: {
    title: 'Campus & Workplace Safety Command Platform | Sabhijude',
    description:
      'Live SOS dispatch consoles, anonymous incident reporting, and campus-wide safety broadcasts for colleges and workplaces.',
    url: '/organization-request',
    type: 'website',
  },
};

export default function OrganizationRequestPage() {
  const breadcrumbs = getBreadcrumbSchema([
    { name: 'Home', item: '/' },
    { name: 'For Organizations', item: '/organization-request' },
  ]);

  return (
    <>
      <JsonLd data={breadcrumbs} />
      <OrganizationRequestClient />
    </>
  );
}
