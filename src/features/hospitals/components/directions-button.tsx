'use client';

import { ChevronRight, Navigation } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useId, useState } from 'react';

import { Button } from '@/components/ui/button';
import {
  ResponsiveDialog,
  ResponsiveDialogContent,
} from '@/components/ui/responsive-dialog';
import {
  buildDirections,
  DIRECTIONS_APPS,
  type DirectionsApp,
} from '@/features/hospitals/directions';
import {
  readDirectionsApp,
  saveDirectionsApp,
} from '@/features/hospitals/directions-preference';
import type { LatLng } from '@/features/map/map-geo';
import { cn } from '@/lib/utils';

/** 앱이 열리면 페이지가 가려진다. 이 시간 안에 가려지지 않으면 앱이 없다고 보고 웹 지도로 보낸다. */
const APP_OPEN_WAIT_MS = 1500;

const isMobileDevice = () =>
  /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

function openWithFallback(scheme: string | null, web: string) {
  if (!scheme || !isMobileDevice()) {
    window.open(web, '_blank', 'noopener,noreferrer');
    return;
  }
  const fallback = window.setTimeout(() => {
    if (document.visibilityState === 'visible') window.location.href = web;
  }, APP_OPEN_WAIT_MS);
  document.addEventListener(
    'visibilitychange',
    () => window.clearTimeout(fallback),
    { once: true },
  );
  window.location.href = scheme;
}

/**
 * 대중교통 길찾기. 휴대폰은 고른 지도 앱(네이버·카카오)을 열고, 내 위치를 알면 출발지로 넘긴다. 처음에는 앱을 고르는 시트를 띄우고,
 * "다음부터 바로 열기"를 고르면 그 앱으로 바로 연다. 컴퓨터는 시트에서 고른 앱의 웹 지도를 새 창으로 연다.
 */
export function DirectionsButton({
  name,
  query,
  position,
  origin = null,
  variant = 'outline',
  size = 'sm',
  className,
}: {
  name: string;
  /** 웹 지도 검색어. 주소가 있으면 주소가 병원 이름보다 정확하다. */
  query: string;
  position: LatLng | null;
  /** 기기에서 잡은 내 위치. 없으면 앱이 현재 위치에서 시작한다. */
  origin?: LatLng | null;
  variant?: 'outline' | 'primary';
  size?: 'sm' | 'lg';
  className?: string;
}) {
  const t = useTranslations('common.directions');
  const [isOpen, setIsOpen] = useState(false);
  const [remember, setRemember] = useState(false);
  const rememberId = useId();

  const go = (app: DirectionsApp) => {
    const { scheme, web } = buildDirections({
      app,
      name,
      query,
      position,
      origin: origin && { ...origin, name: t('myLocation') },
      appname: window.location.origin,
    });
    openWithFallback(scheme, web);
  };

  const handleClick = () => {
    const saved = isMobileDevice() ? readDirectionsApp() : null;
    if (saved) go(saved);
    else setIsOpen(true);
  };

  const choose = (app: DirectionsApp) => {
    /** 닫히는 동안 한 번 더 눌려 지도가 두 번 열리지 않게 한다. */
    if (!isOpen) return;
    if (remember) saveDirectionsApp(app);
    setIsOpen(false);
    if (!isMobileDevice()) {
      go(app);
      return;
    }
    /** 앱을 여는 이동이 시트가 쌓은 기록 칸을 되돌리는 것과 겹치지 않게, 되돌린 뒤에 연다. */
    window.setTimeout(() => go(app), 150);
  };

  return (
    <>
      <Button
        type="button"
        variant={variant}
        size={size}
        onClick={handleClick}
        className={cn('relative z-10', className)}
      >
        <Navigation aria-hidden="true" />
        {t('label')}
        <span className="sr-only">{t('description', { name })}</span>
      </Button>
      <ResponsiveDialog open={isOpen} onOpenChange={setIsOpen}>
        <ResponsiveDialogContent title={t('sheetTitle', { name })}>
          <p className="text-body-sm text-text-secondary">
            {origin ? t('fromMyLocation') : t('fromAppLocation')}
          </p>
          <ul className="mt-2 flex flex-col divide-y divide-hairline">
            {DIRECTIONS_APPS.map((app) => (
              <li key={app}>
                <button
                  type="button"
                  onClick={() => choose(app)}
                  className="flex min-h-14 w-full items-center justify-between gap-3 text-left text-body hover:bg-surface active:bg-surface"
                >
                  <span className="font-semibold">{t(`apps.${app}`)}</span>
                  <span className="flex items-center gap-0.5 text-body-sm text-text-secondary">
                    {t('open')}
                    <ChevronRight aria-hidden="true" className="size-4" />
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <label
            htmlFor={rememberId}
            className="mt-3 flex min-h-11 cursor-pointer items-center gap-3 text-body-sm"
          >
            <input
              id={rememberId}
              type="checkbox"
              checked={remember}
              onChange={(event) => setRemember(event.target.checked)}
              className="size-5 accent-primary"
            />
            {t('remember')}
          </label>
        </ResponsiveDialogContent>
      </ResponsiveDialog>
    </>
  );
}
