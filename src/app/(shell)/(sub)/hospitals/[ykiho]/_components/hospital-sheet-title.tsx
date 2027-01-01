import { Tag } from '@/components/ui/tag';
import { formatLocation } from '@/features/regions/format-location';
import type { components } from '@/lib/api/schema';

type Hospital = components['schemas']['HospitalDetailResponse'];

/** 시트의 숨김 높이에서도 어느 병원인지 보이게 종별·지역과 이름만 둔다. */
export function HospitalSheetTitle({ hospital }: { hospital: Hospital }) {
  const region = formatLocation(hospital.sidoName, hospital.sgguName);
  return (
    <div className="flex flex-col gap-1 px-page pb-3">
      {(hospital.className || region) && (
        <p className="flex flex-wrap items-center gap-2 text-caption-strong text-text-secondary">
          {hospital.className && <Tag>{hospital.className}</Tag>}
          {region && <span>{region}</span>}
        </p>
      )}
      {/* 제목(h1)은 HospitalHeader가 가지므로, 보이는 사본인 여기는 낭독기에 숨긴다. */}
      <p
        aria-hidden="true"
        className="min-w-0 text-title text-balance wrap-break-word break-keep"
      >
        {hospital.name}
      </p>
    </div>
  );
}
