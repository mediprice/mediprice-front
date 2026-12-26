'use client';

import { useTranslations } from 'next-intl';

import { PageContainer } from '@/components/layout/page-container';
import { LoginRequired } from '@/features/auth/components/login-required';
import { MySideNav } from '@/features/auth/components/my-side-nav';
import { MySubPageHeader } from '@/features/auth/components/my-sub-page-header';

import { HistoryList } from './history-list';
import { HistoryListSkeleton } from './history-list-skeleton';

export function HistoryView() {
  const t = useTranslations('library.history');
  return (
    <>
      <MySubPageHeader title={t('title')} description={t('description')} />
      <div className="flex-1 bg-bg">
        <PageContainer className="pt-4 pb-section md:max-w-2xl lg:grid lg:max-w-page lg:grid-cols-[14rem_1fr] lg:items-start lg:gap-8 lg:pt-0">
          <MySideNav />
          <div>
            <LoginRequired reason="history" fallback={<HistoryListSkeleton />}>
              <HistoryList />
            </LoginRequired>
          </div>
        </PageContainer>
      </div>
    </>
  );
}
