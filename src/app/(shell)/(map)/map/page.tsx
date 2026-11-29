import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

import { parseMapParams } from '@/features/map/map-params';
import { ClientMessages } from '@/i18n/client-messages';

import { MapTabView } from './_components/map-tab-view';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('map.metadata');
  return {
    title: t('title'),
    description: t('description'),
    alternates: { canonical: '/map' },
  };
}

export default async function MapPage({ searchParams }: PageProps<'/map'>) {
  const params = parseMapParams(await searchParams);
  const t = await getTranslations('map.topBar');

  return (
    <ClientMessages
      namespaces={[
        'map',
        'legal.document',
        'home.categories',
        'hospitals.detail',
        'hospitals.openStatus',
        'liveFee',
      ]}
    >
      <h1 className="sr-only">{t('title')}</h1>
      <MapTabView initialParams={params} />
    </ClientMessages>
  );
}
