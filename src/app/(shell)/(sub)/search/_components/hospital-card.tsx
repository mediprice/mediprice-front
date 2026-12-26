import { ChevronRight } from 'lucide-react';
import Link from 'next/link';

import { FavoriteButton } from '@/features/favorites/components/favorite-button';
import { HospitalIdentity } from '@/features/hospitals/components/hospital-identity';
import { formatLocation } from '@/features/regions/format-location';
import type { components } from '@/lib/api/schema';

import { KeepNamePrefix } from './keep-phrase';

type HospitalSummary = components['schemas']['HospitalSummaryResponse'];

/**
 * 병원 결과 줄. 줄 전체는 이름 링크가 덮고(after 영역), 관심 버튼만 그 위에 올린다.
 * 진료과 정보는 목록 API에 없어 종별과 시군구를 이름 아래에 보여 준다.
 */
export function HospitalCard({ hospital }: { hospital: HospitalSummary }) {
  const location = formatLocation(hospital.sidoName, hospital.sgguName);
  const meta = [hospital.className, location].filter(Boolean).join(' · ');

  return (
    <article className="relative -mx-2 flex items-center gap-2 rounded-xl px-2 py-3.5 hover:bg-surface has-[a:active]:bg-surface">
      <HospitalIdentity
        as="h2"
        className="flex-1"
        nameClassName="text-body font-semibold wrap-anywhere break-keep"
        name={
          <Link
            href={`/hospitals/${encodeURIComponent(hospital.ykiho)}`}
            className="rounded-sm after:absolute after:inset-0 after:rounded-xl"
          >
            <KeepNamePrefix name={hospital.name} />
          </Link>
        }
        meta={meta || undefined}
      >
        {hospital.address && (
          <p className="text-caption text-text-tertiary">{hospital.address}</p>
        )}
      </HospitalIdentity>
      <FavoriteButton
        ykiho={hospital.ykiho}
        hospital={{
          name: hospital.name,
          className: hospital.className,
          address: hospital.address,
          phone: hospital.phone,
        }}
        variant="icon"
        className="relative"
      />
      <ChevronRight
        aria-hidden="true"
        className="size-5 shrink-0 text-text-tertiary"
      />
    </article>
  );
}
