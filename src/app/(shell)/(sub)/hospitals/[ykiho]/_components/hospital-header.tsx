'use client';

import { MapPin } from 'lucide-react';
import type { Route } from 'next';
import { useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';

import {
  Breadcrumb,
  BreadcrumbCurrent,
  BreadcrumbLink,
} from '@/components/layout/breadcrumb';
import { PageContainer } from '@/components/layout/page-container';
import { Tag } from '@/components/ui/tag';
import { CompareToggle } from '@/features/comparison/components/compare-toggle';
import { FavoriteButton } from '@/features/favorites/components/favorite-button';
import { OpenStatusLine } from '@/features/hospitals/components/open-status-line';
import { parseItemParam } from '@/features/hospitals/detail-links';
import { formatLocation } from '@/features/regions/format-location';
import { ShareButton } from '@/features/share/share-button';
import type { components } from '@/lib/api/schema';
import { cn } from '@/lib/utils';

import { HospitalContacts } from './hospital-contacts';

type Hospital = components['schemas']['HospitalDetailResponse'];

/** 띠가 넓으면(지도 없는 한 화면) 관심·비교 버튼을 이름 오른쪽에, 좁으면 연락처 아래에 둔다. */
export function HospitalHeader<T extends string>({
  hospital,
  itemCrumb,
  titleInSheet = false,
}: {
  hospital: Hospital;
  itemCrumb: { href: Route<T>; name: string } | null;
  /** 모바일 시트 머리(HospitalSheetTitle)가 이름을 보여 주면 lg 미만에서는 여기서 빼서 두 번 나오지 않게 한다. */
  titleInSheet?: boolean;
}) {
  const tNav = useTranslations('nav');
  /** HospitalDetail이 선택 항목을 history로 바꿔도 useSearchParams가 따라온다. */
  const itemCode = parseItemParam(useSearchParams().get('item'));
  const region = [
    formatLocation(hospital.sidoName, hospital.sgguName),
    hospital.emdongName,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className="@container bg-bg">
      <PageContainer
        className={cn(
          'flex flex-col gap-2.5 pb-5',
          titleInSheet ? 'max-lg:pt-1' : 'pt-6',
          'lg:pt-4 lg:pb-7 @5xl:grid @5xl:grid-cols-[minmax(0,1fr)_auto] @5xl:gap-x-8',
        )}
      >
        <div className="hidden lg:block @5xl:col-span-2">
          <Breadcrumb>
            <BreadcrumbLink href="/">{tNav('home')}</BreadcrumbLink>
            {itemCrumb && (
              <BreadcrumbLink href={itemCrumb.href}>
                {itemCrumb.name}
              </BreadcrumbLink>
            )}
            <BreadcrumbCurrent>{hospital.name}</BreadcrumbCurrent>
          </Breadcrumb>
        </div>
        {(hospital.className || region) && (
          <p
            className={cn(
              'flex flex-wrap items-center gap-2 text-caption-strong text-text-secondary @5xl:col-start-1',
              titleInSheet && 'max-lg:hidden',
            )}
          >
            {hospital.className && <Tag>{hospital.className}</Tag>}
            {region && <span>{region}</span>}
          </p>
        )}
        <h1
          className={cn(
            'min-w-0 text-title text-balance wrap-break-word break-keep @5xl:col-start-1',
            titleInSheet && 'max-lg:sr-only',
          )}
        >
          {hospital.name}
        </h1>
        {hospital.address && (
          <p className="flex items-start gap-1.5 text-body-sm text-text-secondary @5xl:col-start-1">
            <MapPin
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0 text-text-tertiary"
            />
            <span className="min-w-0 wrap-break-word">{hospital.address}</span>
          </p>
        )}
        <OpenStatusLine
          info={hospital.operatingInfo}
          className="@5xl:col-start-1"
        />
        <HospitalContacts hospital={hospital} />
        <div className="flex flex-wrap items-center gap-2 @5xl:col-start-2 @5xl:row-start-3 @5xl:self-center">
          <FavoriteButton
            ykiho={hospital.ykiho}
            hospital={{
              name: hospital.name,
              className: hospital.className,
              address: hospital.address,
              phone: hospital.phone,
            }}
            variant="labeled"
          />
          <CompareToggle
            ykiho={hospital.ykiho}
            name={hospital.name}
            itemCode={itemCode}
          />
          <ShareButton />
        </div>
      </PageContainer>
    </div>
  );
}
