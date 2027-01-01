'use client';

import { SlidersHorizontal } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import { useWhenOnline } from '@/features/feedback/require-online';
import type { PriceFilters } from '@/features/npay/price-filters';

import { FilterSheet } from './filter-sheet';

/** "더 보기"를 이만큼 읽은 뒤에도 남았으면 끝까지 넘기기보다 시·군·구로 좁히라고 안내한다. */
const NARROW_HINT_PAGES = 4;

/** 데스크톱은 필터 열이 옆에 있어 그 첫 칸으로 포커스를 옮긴다. */
function focusFilterColumn() {
  document
    .getElementById('item-filters-title')
    ?.closest('aside')
    ?.querySelector<HTMLElement>(
      'input:checked:not(:disabled), select:not(:disabled)',
    )
    ?.focus();
}

export function PriceListFooter({
  code,
  filters,
  query,
  pagesRead,
  total,
  shown,
}: {
  code: string;
  filters: PriceFilters;
  query: {
    hasNextPage: boolean;
    isFetchingNextPage: boolean;
    isFetchNextPageError: boolean;
    fetchNextPage: (options: { cancelRefetch: boolean }) => Promise<unknown>;
  };
  pagesRead: number;
  /** 요약을 아직 못 받았으면 undefined다. */
  total: number | undefined;
  shown: number;
}) {
  const t = useTranslations('items.list');
  const tActions = useTranslations('common.actions');
  const whenOnline = useWhenOnline();

  return (
    <div className="flex flex-col items-center gap-3 pt-2">
      {total !== undefined && (
        <p className="text-caption text-text-tertiary tabular-nums">
          {t('progress', {
            total: Math.max(total, shown),
            shown,
          })}
        </p>
      )}
      {query.isFetchNextPageError && (
        <p role="alert" className="text-body-sm text-danger">
          {t('loadMoreError')}
        </p>
      )}
      {query.hasNextPage && !filters.sggu && pagesRead >= NARROW_HINT_PAGES && (
        <div className="flex w-full flex-wrap items-center justify-between gap-x-3 gap-y-2 border-t border-hairline pt-4 text-text-secondary">
          <p className="min-w-0 flex-[1_1_14rem] text-body-sm">
            {t('narrowHint')}
          </p>
          <FilterSheet
            code={code}
            filters={filters}
            trigger={
              <Button variant="tint" size="sm" className="lg:hidden">
                <SlidersHorizontal aria-hidden="true" />
                {t('narrowAction')}
              </Button>
            }
          />
          <Button
            variant="tint"
            size="sm"
            className="max-lg:hidden"
            onClick={focusFilterColumn}
          >
            <SlidersHorizontal aria-hidden="true" />
            {t('narrowAction')}
          </Button>
        </div>
      )}
      {query.hasNextPage && (
        <Button
          variant="outline"
          size="md"
          className="w-full lg:w-auto lg:min-w-60"
          isLoading={query.isFetchingNextPage}
          onClick={whenOnline(
            () => void query.fetchNextPage({ cancelRefetch: false }),
          )}
        >
          {query.isFetchNextPageError ? tActions('retry') : tActions('more')}
        </Button>
      )}
    </div>
  );
}
