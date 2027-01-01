'use client';

import { useQuery } from '@tanstack/react-query';
import { ExternalLink, Info } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';

import {
  Breadcrumb,
  BreadcrumbCurrent,
  BreadcrumbLink,
} from '@/components/layout/breadcrumb';
import { Skeleton } from '@/components/ui/skeleton';
import { Tag } from '@/components/ui/tag';
import { coverageNotice } from '@/features/npay/coverage-notice';
import { itemExplanation } from '@/features/npay/item-explanation';
import { formatItemPath } from '@/features/npay/item-name';
import { npayQueries } from '@/features/npay/queries';
import { useCategoryLabel } from '@/features/npay/use-category-label';
import {
  regionQuery,
  type ServiceRegion,
} from '@/features/regions/service-region';
import { ShareButton } from '@/features/share/share-button';
import { cn } from '@/lib/utils';

/** 데스크톱은 홈 › 대분류(검색 분류 화면) › 항목 경로와 출처를, 모바일은 대분류 꼬리표를 보여 준다(모바일 출처는 평균 아래에 따로 둔다). */
export function ItemHeader({
  code,
  region,
  dataDate = null,
}: {
  code: string;
  region: ServiceRegion;
  /** 공개 데이터 기준일(YYYY-MM-DD). 모르면 출처만 쓴다. */
  dataDate?: string | null;
}) {
  const t = useTranslations('items');
  const categoryLabel = useCategoryLabel();
  const { data, isPending } = useQuery(npayQueries.detail(code));
  const searched = useSearchParams().get('q')?.trim();

  if (isPending) {
    return (
      <div className="flex flex-col gap-2.5">
        <Skeleton className="h-7 w-24 lg:h-11" />
        <h1 className="text-title">
          <span className="sr-only">{t('header.loading')}</span>
          <Skeleton className="h-8 w-48 lg:h-10.5" />
        </h1>
        <SourceLine dataDate={dataDate} className="max-lg:hidden" />
      </div>
    );
  }

  /** 원인과 다시 시도는 아래 목록의 빈 상태 하나로 모은다(같은 문장·버튼이 화면에 두 번 나오지 않게). 이미 받은 이름이 있으면 다시 받기에 실패해도 그대로 둔다. */
  if (!data) {
    return (
      <div className="flex flex-col gap-2.5">
        <h1 className="text-title">{t('header.fallbackTitle')}</h1>
        <SourceLine dataDate={dataDate} className="max-lg:hidden" />
      </div>
    );
  }

  const title = formatItemPath(data.name, data.mdivName);
  const explanation = itemExplanation(data);
  const coverage = coverageNotice(code);
  /** 검색에서 바로 넘어왔는데 이름이 검색어와 다르면(일상 말로 찾은 공식 이름) 어떤 말로 찾았는지 알려 준다. */
  const compact = (text: string) => text.replace(/\s/g, '').toLowerCase();
  const showSearched =
    !!searched && !compact(title).includes(compact(searched));
  const categoryQuery = new URLSearchParams({
    ...(data.mdivCode && { code: data.mdivCode }),
    ...regionQuery(region),
  }).toString();

  return (
    <div className="flex flex-col gap-2.5">
      <Breadcrumb>
        <BreadcrumbLink href="/">{t('breadcrumb.home')}</BreadcrumbLink>
        {data.mdivCode && data.mdivName && (
          <BreadcrumbLink href={`/search?${categoryQuery}`}>
            {categoryLabel(data.mdivCode, data.mdivName)}
          </BreadcrumbLink>
        )}
        <BreadcrumbCurrent>{title}</BreadcrumbCurrent>
      </Breadcrumb>
      {data.mdivName && (
        <Tag className="w-fit lg:hidden">
          {categoryLabel(data.mdivCode, data.mdivName)}
        </Tag>
      )}
      <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
        <h1 className="min-w-0 flex-[1_1_10rem] text-title">{title}</h1>
        <ShareButton className="mt-1 shrink-0" />
      </div>
      {showSearched && (
        <p className="text-body-sm text-text-secondary">
          {t('header.searchedBy', { query: searched })}
        </p>
      )}
      {(explanation.path.length > 0 ||
        explanation.detail ||
        explanation.description) && (
        <div className="flex flex-col gap-1 text-body-sm">
          {explanation.path.length > 0 && (
            <p className="text-text-tertiary">
              {t('header.officialPath', {
                path: explanation.path.join(' › '),
              })}
            </p>
          )}
          {explanation.detail && (
            <p className="font-semibold">{explanation.detail}</p>
          )}
          {explanation.description && (
            <p className="text-text-secondary">{explanation.description}</p>
          )}
        </div>
      )}
      {coverage && (
        <div
          role="note"
          className="flex items-start gap-2 rounded-lg bg-surface px-4 py-3 text-body-sm"
        >
          <Info
            aria-hidden="true"
            className="mt-0.5 size-5 shrink-0 text-primary"
          />
          <div className="flex min-w-0 flex-col gap-1">
            <p className="font-semibold">
              {t(`coverageNotice.${coverage.id}.title`)}
            </p>
            <p className="text-text-secondary">
              {t(`coverageNotice.${coverage.id}.body`)}
            </p>
            <a
              href={coverage.sourceUrl}
              target="_blank"
              rel="noopener"
              className="inline-flex min-h-11 w-fit items-center gap-1 text-primary-text underline underline-offset-4 hover:decoration-2"
            >
              {t('coverageNotice.source')}
              <ExternalLink aria-hidden="true" className="size-4 shrink-0" />
              <span className="sr-only">{t('coverageNotice.newTab')}</span>
            </a>
          </div>
        </div>
      )}
      <SourceLine dataDate={dataDate} className="max-lg:hidden" />
    </div>
  );
}

/** 출처·자료 기준일과 공개 가격이 실제 진료비와 다를 수 있다는 한 문장. 가격 화면마다 평균 가까이에 둔다. */
export function SourceLine({
  dataDate,
  className,
}: {
  dataDate: string | null;
  className?: string;
}) {
  const t = useTranslations('items.header');
  return (
    <p className={cn('text-caption text-text-tertiary', className)}>
      {dataDate
        ? t('sourceWithDate', {
            date: new Date(`${dataDate}T00:00:00+09:00`),
          })
        : t('source')}
    </p>
  );
}
