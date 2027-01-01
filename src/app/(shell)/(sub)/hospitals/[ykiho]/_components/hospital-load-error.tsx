'use client';

import { Building2, CircleAlert } from 'lucide-react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';

import { PageContainer } from '@/components/layout/page-container';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { errorMessageKey } from '@/lib/api/error-message';
import { ApiError } from '@/lib/api/errors';

export function HospitalLoadError({
  error,
  isRetrying,
  onRetry,
}: {
  error: unknown;
  isRetrying: boolean;
  onRetry: () => void;
}) {
  const t = useTranslations('hospitals.detail');
  const tErrors = useTranslations('errors');
  const tActions = useTranslations('common.actions');
  const isNotFound =
    error instanceof ApiError &&
    (error.code === 'HOSPITAL_NOT_FOUND' || error.status === 404);

  return (
    <PageContainer className="py-section">
      <h1 className="sr-only">{t('topBarTitle')}</h1>
      {isNotFound ? (
        <EmptyState
          icon={<Building2 />}
          title={tErrors('hospitalNotFound')}
          description={t('notFound.description')}
          action={
            <Button asChild variant="tint" size="md">
              <Link href="/">{t('notFound.home')}</Link>
            </Button>
          }
        />
      ) : (
        <EmptyState
          icon={<CircleAlert />}
          title={t('loadErrorTitle')}
          description={tErrors(errorMessageKey(error))}
          action={
            <Button
              variant="tint"
              size="md"
              isLoading={isRetrying}
              onClick={onRetry}
            >
              {tActions('retry')}
            </Button>
          }
        />
      )}
    </PageContainer>
  );
}
