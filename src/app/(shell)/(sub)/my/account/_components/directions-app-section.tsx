'use client';

import { Navigation } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useSyncExternalStore } from 'react';

import { Button } from '@/components/ui/button';
import { SectionHeader } from '@/components/ui/section-header';
import { showToast } from '@/features/feedback/toast-store';
import {
  readDirectionsApp,
  saveDirectionsApp,
} from '@/features/hospitals/directions-preference';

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
      className="flex flex-col gap-3"
    >
      <SectionHeader id="account-directions-title" title={t('title')} />
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 rounded-xl bg-bg px-4 py-4 shadow-card lg:px-5">
        <div className="flex min-w-0 flex-1 basis-60 items-start gap-3">
          <span
            aria-hidden="true"
            className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-surface text-text-secondary max-[22rem]:hidden [&_svg]:size-5"
          >
            <Navigation strokeWidth={1.75} />
          </span>
          <div className="flex min-w-0 flex-col gap-0.5">
            <h3 className="text-body break-keep">{t('rowTitle')}</h3>
            <p className="text-body-sm text-text-secondary">
              {saved ? t('saved', { app: tApps(saved) }) : t('none')}
            </p>
          </div>
        </div>
        {saved && (
          <Button
            variant="neutral"
            size="md"
            onClick={reset}
            className="w-full md:w-auto"
          >
            {t('reset')}
          </Button>
        )}
      </div>
    </section>
  );
}
