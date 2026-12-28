'use client';

import { useTranslations } from 'next-intl';
import { useSyncExternalStore } from 'react';

import { Button } from '@/components/ui/button';
import { SectionHeader } from '@/components/ui/section-header';
import { MY_SECTION_BAND } from '@/features/auth/components/my-sub-page-header';
import { showToast } from '@/features/feedback/toast-store';
import {
  readDirectionsApp,
  saveDirectionsApp,
} from '@/features/hospitals/directions-preference';
import { cn } from '@/lib/utils';

const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

/** 길찾기에서 "다음부터 바로 열기"로 저장한 지도 앱을 보여 주고 지울 수 있게 한다. 기기에만 저장된 값이다. */
export function DirectionsAppSection() {
  const t = useTranslations('mypage.account.directions');
  const tApps = useTranslations('common.directions.apps');
  const saved = useSyncExternalStore(subscribe, readDirectionsApp, () => null);

  const reset = () => {
    saveDirectionsApp(null);
    listeners.forEach((listener) => listener());
    showToast(t('resetDone'));
  };

  return (
    <section
      aria-labelledby="account-directions-title"
      className={cn('flex flex-col gap-3', MY_SECTION_BAND)}
    >
      <SectionHeader id="account-directions-title" title={t('title')} />
      <div className="flex min-h-11 items-center justify-between gap-4">
        <p className="min-w-0 text-body">
          {saved ? t('saved', { app: tApps(saved) }) : t('none')}
        </p>
        {saved && (
          <Button
            variant="neutral"
            size="md"
            onClick={reset}
            className="shrink-0"
          >
            {t('reset')}
          </Button>
        )}
      </div>
    </section>
  );
}
