'use client';

import { MapPin } from 'lucide-react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';

import { useGeolocation } from '@/features/map/use-geolocation';
import { useLocationAccess } from '@/features/map/use-location-access';
import { cn } from '@/lib/utils';

/** 지금 기준 위치를 짧게 보여 준다. 누르면 지도로 가서 기존 위치 게이트(로그인·동의·권한)를 거친다. */
export function LocationChip({
  className,
  ...props
}: {
  className?: string;
  'data-tour'?: string;
}) {
  const t = useTranslations('home.location');
  const access = useLocationAccess();
  const { permission } = useGeolocation();

  const isNearMe = access === 'ready' && permission === 'granted';
  return (
    <Link
      {...props}
      href="/map"
      className={cn(
        'inline-flex min-h-9 shrink-0 items-center gap-1 rounded-full px-2.5 text-label text-text-secondary hover:bg-surface active:bg-surface',
        className,
      )}
    >
      <MapPin aria-hidden="true" className="size-4" strokeWidth={1.75} />
      <span className={cn(isNearMe && 'text-text-primary')}>
        {isNearMe ? t('nearMe') : t('set')}
      </span>
    </Link>
  );
}
