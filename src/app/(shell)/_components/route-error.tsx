'use client';

import { CircleAlert } from 'lucide-react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { useEffect } from 'react';

import { PageContainer } from '@/components/layout/page-container';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';

export function RouteError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  const t = useTranslations('errors.page.error');
  const tActions = useTranslations('common.actions');

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <PageContainer className="flex-1 pt-4 pb-section lg:pt-10">
      <EmptyState
        titleAs="h1"
        icon={<CircleAlert />}
        title={t('title')}
        description={t('description')}
        action={
          <>
            <Button variant="tint" size="md" onClick={retry}>
              {tActions('retry')}
            </Button>
            <Button asChild variant="ghost" size="md">
              <Link href="/">{t('home')}</Link>
            </Button>
          </>
        }
      />
    </PageContainer>
  );
}
