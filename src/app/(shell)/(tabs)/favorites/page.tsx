import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

import { ClientMessages } from '@/i18n/client-messages';

import { FavoritesView } from './_components/favorites-view';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('library.favorites');
  return { title: t('title') };
}

export default function FavoritesPage() {
  return (
    <ClientMessages namespaces={['library.favorites', 'mypage.menu']}>
      <FavoritesView />
    </ClientMessages>
  );
}
