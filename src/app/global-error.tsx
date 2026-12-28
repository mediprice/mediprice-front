'use client';

import 'pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css';
import './globals.css';

import { CircleAlert } from 'lucide-react';
import Link from 'next/link';
import { createTranslator } from 'next-intl';
import { useEffect } from 'react';

import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import errors from '@/i18n/messages/ko/errors.json';

/** 루트 레이아웃 자체가 실패하면 NextIntlClientProvider도 없으므로 errors 문구만 직접 읽는다. */
const t = createTranslator({
  locale: 'ko',
  messages: { errors },
  namespace: 'errors.page.global',
});

export default function GlobalError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="ko">
      <body>
        <title>{t('title')}</title>
        <main className="min-h-dvh pt-4 px-page lg:pt-10">
          <EmptyState
            titleAs="h1"
            icon={<CircleAlert />}
            title={t('title')}
            description={t('description')}
            action={
              <>
                <Button variant="tint" size="md" onClick={retry}>
                  {t('retry')}
                </Button>
                <Button asChild variant="ghost" size="md">
                  <Link href="/">{t('home')}</Link>
                </Button>
              </>
            }
          />
        </main>
      </body>
    </html>
  );
}
