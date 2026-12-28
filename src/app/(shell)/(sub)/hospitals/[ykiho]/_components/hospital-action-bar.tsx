'use client';

import { Phone } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import { FavoriteButton } from '@/features/favorites/components/favorite-button';
import { DirectionsButton } from '@/features/hospitals/components/directions-button';
import { toTelHref } from '@/features/hospitals/detail-links';
import type { LatLng } from '@/features/map/map-geo';
import type { components } from '@/lib/api/schema';

type Hospital = components['schemas']['HospitalDetailResponse'];

/** 모바일 병원 상세 아래에 늘 떠 있는 관심·전화·길찾기. 길찾기가 이 화면의 대표 행동이다. */
export function HospitalActionBar({
  hospital,
  position,
}: {
  hospital: Hospital;
  position: LatLng | null;
}) {
  const t = useTranslations('hospitals.actionBar');
  const tel = toTelHref(hospital.phone);
  return (
    <div
      role="region"
      aria-label={t('label')}
      className="fixed inset-x-0 bottom-0 z-(--z-bottom-cta) flex flex-wrap gap-2 border-t border-hairline bg-bg pt-2.5 px-page pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))] lg:hidden"
    >
      <FavoriteButton
        ykiho={hospital.ykiho}
        hospital={hospital}
        variant="icon"
      />
      {tel && (
        <Button asChild variant="neutral" size="icon">
          <a href={tel} aria-label={t('call')}>
            <Phone aria-hidden="true" />
          </a>
        </Button>
      )}
      <DirectionsButton
        name={hospital.name}
        query={hospital.address?.trim() || hospital.name}
        position={position}
        variant="primary"
        size="lg"
        className="min-w-0 flex-[1_1_8rem]"
      />
    </div>
  );
}
