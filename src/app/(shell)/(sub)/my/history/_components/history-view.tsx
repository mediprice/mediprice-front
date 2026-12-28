'use client';

import { useTranslations } from 'next-intl';

import { LoginRequired } from '@/features/auth/components/login-required';
import {
  MySubPageBody,
  MySubPageHeader,
} from '@/features/auth/components/my-sub-page-header';

import { HistoryList } from './history-list';
import { HistoryListSkeleton } from './history-list-skeleton';

export function HistoryView() {
  const t = useTranslations('library.history');
  return (
    <>
      <MySubPageHeader title={t('title')} description={t('description')} />
      <MySubPageBody>
        <LoginRequired reason="history" fallback={<HistoryListSkeleton />}>
          <HistoryList />
        </LoginRequired>
      </MySubPageBody>
    </>
  );
}
