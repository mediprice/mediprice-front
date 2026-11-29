'use client';

import { MapPin } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { type ReactNode, useState } from 'react';

import { PageContainer } from '@/components/layout/page-container';
import { Button } from '@/components/ui/button';
import { LocationConsentDialog } from '@/features/map/components/location-consent-dialog';
import { useDeviceLocation } from '@/features/map/use-device-location';

import { resolveItemView } from './item-view';
import { NearbyView } from './nearby-view';

/**
 * 항목 화면의 두 보기. 위치를 쓸 수 있으면 내 주변(지도·가까운 순·가격)을 먼저 보이고, 아니면 지역 가격 목록과 "내 위치로 보기" 띠를 보인다.
 * 사용자가 지역 목록을 고르면 이 화면에 있는 동안은 그대로 둔다.
 */
export function ItemViewSwitch({
  code,
  header,
  children,
}: {
  code: string;
  /** 내 주변 보기에서 시트 맨 위에 다시 보일 항목 머리. */
  header: ReactNode;
  /** 지역 가격 목록(지금까지의 화면). */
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
    consentRevoked: false,
  });

  if (view === 'nearby' && location.position && !prefersRegional) {
    return (
      <NearbyView
        code={code}
        position={location.position}
        explanation={<div className="px-1 pb-2">{header}</div>}
        onShowRegional={() => setPrefersRegional(true)}
      />
    );
  }

  const canOffer = view !== 'waiting';
  return (
    <>
      {canOffer && (
        <div className="bg-surface">
          <PageContainer className="pt-4 md:max-w-2xl lg:max-w-page">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-bg px-4 py-3 shadow-card">
              <div className="flex min-w-0 flex-1 basis-56 items-start gap-3">
                <MapPin
                  aria-hidden="true"
                  className="mt-0.5 size-5 shrink-0 text-text-secondary"
                  strokeWidth={1.75}
                />
                <div className="flex flex-col gap-0.5">
                  <p className="text-body font-semibold">{t('bannerTitle')}</p>
                  <p className="text-body-sm text-text-secondary">
                    {location.status === 'denied'
                      ? t('bannerDenied')
                      : t('bannerDescription')}
                  </p>
                </div>
              </div>
              <Button
                variant="tint"
                size="md"
                isLoading={location.isLocating}
                disabled={location.status === 'denied'}
                onClick={() => {
                  setPrefersRegional(false);
                  location.requestLocation();
                }}
                className="w-full md:w-auto"
              >
                {t('bannerButton')}
              </Button>
            </div>
          </PageContainer>
        </div>
      )}
      {children}
      <LocationConsentDialog {...location.consentDialog} />
    </>
  );
}
