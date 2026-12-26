'use client';

import { useTranslations } from 'next-intl';

import { LoginRequired } from '@/features/auth/components/login-required';
import {
  MySubPageBody,
  MySubPageHeader,
} from '@/features/auth/components/my-sub-page-header';
import { useSession } from '@/features/auth/use-session';

import { FavoriteList } from './favorite-list';
import { FavoriteListSkeleton } from './favorite-list-skeleton';

export function FavoritesView() {
  const t = useTranslations('library.favorites');
  const { status } = useSession();
  return (
    <>
      <MySubPageHeader
        isTabRoot
        title={t('title')}
        description={
          status === 'anonymous' ? t('signedOutDescription') : t('description')
        }
      />
      <MySubPageBody>
        <LoginRequired reason="favorite" fallback={<FavoriteListSkeleton />}>
          <FavoriteList />
        </LoginRequired>
      </MySubPageBody>
    </>
  );
}
