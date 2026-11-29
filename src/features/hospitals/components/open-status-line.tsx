'use client';

import { useTranslations } from 'next-intl';
import { useSyncExternalStore } from 'react';

import { openStatus } from '@/features/hospitals/open-status';
import type { components } from '@/lib/api/schema';
import { cn } from '@/lib/utils';

type OperatingInfo = components['schemas']['OperatingInfo'];

const MINUTE = 60 * 1000;
const subscribe = (listener: () => void) => {
  const id = window.setInterval(listener, MINUTE);
  return () => window.clearInterval(id);
};

/** "진료 중 · 오후 6시 30분까지" 한 줄. 지금 시각이 필요해 브라우저에서만 그리고(서버 HTML과 어긋나지 않게), 1분마다 다시 잰다. 판단할 수 없으면 그리지 않는다. */
export function OpenStatusLine({
  info,
  className,
}: {
  info: OperatingInfo | null;
  className?: string;
}) {
  const t = useTranslations('hospitals.openStatus');
  const key = useSyncExternalStore(
    subscribe,
    () => {
      const status = info ? openStatus(info, new Date()) : null;
      return status === null
        ? ''
        : status.state === 'open'
          ? `open|${status.until}`
          : 'closed';
    },
    () => '',
  );
  if (!key) return null;
  const [state, until] = key.split('|');
  const isOpen = state === 'open';
  return (
    <p className={cn('flex items-center gap-2 text-body-sm', className)}>
      <span
        aria-hidden="true"
        className={cn(
          'size-2 rounded-full',
          isOpen ? 'bg-positive' : 'bg-text-tertiary',
        )}
      />
      <span
        className={cn(
          'font-semibold',
          isOpen ? 'text-positive' : 'text-text-secondary',
        )}
      >
        {isOpen ? t('open') : t('closed')}
      </span>
      {isOpen && until && (
        <span className="text-text-secondary">
          {t('until', { time: until })}
        </span>
      )}
    </p>
  );
}
