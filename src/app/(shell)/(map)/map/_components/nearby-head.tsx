'use client';

import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { Select } from '@/components/ui/select';
import { RADIUS_OPTIONS, type RadiusOption } from '@/features/map/map-geo';
import type { NearbySort } from '@/features/map/queries';
import { cn } from '@/lib/utils';

/** 시트를 숨겨도 이 줄은 보이므로 조회 실패도 여기서 알리고 다시 시도하게 한다. */
export function NearbyHead({
  count,
  hasMore,
  isLoading,
  radius,
  onRadiusChange,
  item,
  sort,
  onSortChange,
  baseCaption,
  isError,
  isRetrying,
  onRetry,
  className,
}: {
  /** 어디 기준인지 알리는 한 줄이다(map.tab.base). */
  baseCaption: string;
  isError: boolean;
  isRetrying: boolean;
  onRetry: () => void;
  /** 정확한 중심에서 반경 안으로 거른 병원 수이고, 다음 페이지가 남았으면(hasMore) "N곳 이상"이다. */
  count: number;
  hasMore: boolean;
  isLoading: boolean;
  radius: RadiusOption;
  onRadiusChange: (radius: RadiusOption) => void;
  item: string | null;
  sort: NearbySort;
  onSortChange: (sort: NearbySort) => void;
  className?: string;
}) {
  const t = useTranslations('map.tab');
  const tActions = useTranslations('common.actions');
  return (
    <div className={cn('flex flex-col gap-2 px-page pb-3', className)}>
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 id="map-tab-list-title" className="text-heading break-keep">
            {isError
              ? t('error')
              : isLoading
                ? t('headLoading')
                : t('headTitle', {
                    km: radius / 1000,
                    count,
                    more: hasMore ? 'yes' : 'no',
                  })}
          </h2>
          <p className="text-caption text-text-tertiary">{baseCaption}</p>
        </div>
        <Select
          aria-label={t('radiusLabel')}
          value={String(radius)}
          onValueChange={(value) => {
            const next = RADIUS_OPTIONS.find(
              (option) => String(option) === value,
            );
            if (next !== undefined) onRadiusChange(next);
          }}
          options={RADIUS_OPTIONS.map((value) => ({
            value: String(value),
            label: t('radius', { km: value / 1000 }),
          }))}
          className="min-h-11 w-24 shrink-0 text-label"
        />
      </div>
      {isError && (
        <Button
          variant="outline"
          size="md"
          className="self-start"
          isLoading={isRetrying}
          onClick={onRetry}
        >
          {tActions('retry')}
        </Button>
      )}
      {item && !isError && (
        <SegmentedControl
          name="map-tab-sort"
          aria-label={t('sortLabel')}
          value={sort}
          onValueChange={onSortChange}
          options={[
            { value: 'distance', label: t('sortDistance') },
            { value: 'price', label: t('sortPrice') },
          ]}
        />
      )}
    </div>
  );
}
