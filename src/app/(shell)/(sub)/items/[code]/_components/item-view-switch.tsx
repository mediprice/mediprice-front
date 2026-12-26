'use client';

import { ChevronRight, LoaderCircle, LocateFixed } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { type ReactNode, useState } from 'react';

import { PageContainer } from '@/components/layout/page-container';
import { Skeleton } from '@/components/ui/skeleton';
import { LocationConsentDialog } from '@/features/map/components/location-consent-dialog';
import { useDeviceLocation } from '@/features/map/use-device-location';
import { cn } from '@/lib/utils';

import { resolveItemView } from './item-view';
import { NearbyView } from './nearby-view';

/**
 * 항목 화면의 두 보기. 위치를 쓸 수 있으면 내 주변(지도·가까운 순·가격)을 먼저 보이고, 아니면 지역 가격 목록과 그 위 "내 위치에서 가까운 순으로 보기" 한 줄을 보인다.
 * 사용자가 지역 목록을 고르면 이 화면에 있는 동안은 그대로 둔다.
 */
export function ItemViewSwitch({
  code,
  header,
  note,
  lead,
  children,
}: {
  code: string;
  /** 내 주변 보기에서 다시 보일 항목 머리. */
  header: ReactNode;
  /** 내 주변 목록 위에 둘 출처 한 문장. */
  note: ReactNode;
  /** 지역 보기의 머리와 도구줄. 위치 제안 줄은 이 바로 아래에 온다. */
  lead: ReactNode;
  /** 지역 가격 목록. */
  children: ReactNode;
}) {
  const t = useTranslations('items.nearby');
  const location = useDeviceLocation({ autoLocate: true });
  const [prefersRegional, setPrefersRegional] = useState(false);
  const view = resolveItemView({
    access: location.access,
    geo:
      location.status === 'located'
        ? 'located'
        : location.status === 'locating'
          ? 'pending'
          : location.status,
  });

  if (view === 'nearby' && location.position && !prefersRegional) {
    return (
      <NearbyView
        code={code}
        position={location.position}
        explanation={header}
        note={note}
        onShowRegional={() => setPrefersRegional(true)}
      />
    );
  }

  const isDenied = location.status === 'denied';
  /** 누르기 전에 무엇이 필요한지 알린다(로그인·위치 동의는 정책이라 그대로 거친다). */
  const hint = isDenied
    ? t('offerDenied')
    : location.access === 'signedOut'
      ? t('offerSignedOut')
      : location.access === 'needsConsent'
        ? t('offerNeedsConsent')
        : null;
  return (
    <>
      {lead}
      <div className="border-b border-hairline bg-bg lg:border-b-0">
        <PageContainer className="md:max-w-2xl lg:max-w-page lg:pb-4">
          {/** 위치 상태를 확인하는 동안에도 줄 높이를 잡아 둬, 줄이 뒤늦게 떠서 목록을 밀지 않게 한다. */}
          {view === 'waiting' ? (
            <div aria-hidden="true" className="flex min-h-12 items-center">
              <Skeleton className="h-5 w-52" />
            </div>
          ) : (
            <button
              type="button"
              disabled={isDenied}
              aria-busy={location.isLocating || undefined}
              onClick={() => {
                if (location.isLocating) return;
                setPrefersRegional(false);
                location.requestLocation();
              }}
              className="flex min-h-12 w-full items-center gap-2.5 rounded-lg text-left lg:w-auto"
            >
              <LocateFixed
                aria-hidden="true"
                className={cn(
                  'size-5 shrink-0',
                  isDenied ? 'text-text-tertiary' : 'text-primary-text',
                )}
                strokeWidth={1.75}
              />
              <span className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-2">
                <span
                  className={cn(
                    'text-label',
                    isDenied && 'text-text-secondary',
                  )}
                >
                  {t('offer')}
                </span>
                {hint && (
                  <span className="text-caption text-text-tertiary">
                    {hint}
                  </span>
                )}
              </span>
              {location.isLocating ? (
                <LoaderCircle
                  aria-hidden="true"
                  data-allow-motion
                  className="size-5 shrink-0 animate-spin text-text-tertiary"
                />
              ) : (
                !isDenied && (
                  <ChevronRight
                    aria-hidden="true"
                    className="size-5 shrink-0 text-text-tertiary"
                    strokeWidth={1.75}
                  />
                )
              )}
            </button>
          )}
        </PageContainer>
      </div>
      {children}
      <LocationConsentDialog {...location.consentDialog} />
    </>
  );
}
