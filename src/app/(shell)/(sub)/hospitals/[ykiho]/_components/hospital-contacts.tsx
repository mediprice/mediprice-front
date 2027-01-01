'use client';

import { ExternalLink, Globe, Phone, Stethoscope } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { toHomepageUrl, toTelHref } from '@/features/hospitals/detail-links';
import type { components } from '@/lib/api/schema';

type Hospital = components['schemas']['HospitalDetailResponse'];

const META_LINK =
  'inline-flex min-h-11 max-w-full items-center gap-1.5 rounded-md text-label text-text-primary underline-offset-4 hover:underline [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-text-tertiary';

/** 전화·홈페이지·의사 수 가운데 보여 줄 것이 없으면 빈 줄이 자리를 차지하지 않게 그리지 않는다. */
export function HospitalContacts({ hospital }: { hospital: Hospital }) {
  const t = useTranslations('hospitals.detail.header');
  const tel = toTelHref(hospital.phone);
  const homepage = toHomepageUrl(hospital.homepage);
  const doctorCount = hospital.doctorCount ?? 0;
  if (!tel && !homepage && doctorCount <= 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 @5xl:col-start-1">
      {tel && hospital.phone && (
        <a href={tel} className={META_LINK}>
          <Phone aria-hidden="true" />
          <PhoneNumber label={t('call', { phone: hospital.phone })} />
        </a>
      )}
      {homepage && (
        <a
          href={homepage.href}
          target="_blank"
          rel="noopener noreferrer"
          className={META_LINK}
        >
          <Globe aria-hidden="true" />
          {t('homepage')}
          <span className="text-caption text-text-tertiary">
            {t('newWindow')}
          </span>
          <ExternalLink aria-hidden="true" />
        </a>
      )}
      {doctorCount > 0 && (
        <span className="inline-flex min-h-11 items-center gap-1.5 text-label text-text-secondary">
          <Stethoscope
            aria-hidden="true"
            className="size-4 shrink-0 text-text-tertiary"
          />
          {t('doctors', { count: doctorCount })}
        </span>
      )}
    </div>
  );
}

/** 좁은 화면(큰 글자)에서는 지역번호 뒤에서만 줄을 바꾸고 번호 묶음은 끊지 않는다. */
function PhoneNumber({ label }: { label: string }) {
  const cut = label.indexOf('-') + 1;
  return (
    <span className="min-w-0 tabular-nums">
      <span className="whitespace-nowrap">{label.slice(0, cut)}</span>
      <wbr />
      <span className="whitespace-nowrap">{label.slice(cut)}</span>
    </span>
  );
}
