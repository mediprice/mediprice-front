'use client';

import {
  keepPreviousData,
  useInfiniteQuery,
  useQuery,
} from '@tanstack/react-query';
import { Info, Search, SearchX } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';

import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { SectionHeader } from '@/components/ui/section-header';
import { Select } from '@/components/ui/select';
import { useWhenOnline } from '@/features/feedback/require-online';
import { SectionError } from '@/features/hospitals/components/section-error';
import type { VariantSelection } from '@/features/hospitals/detail-links';
import { groupPriceRows } from '@/features/hospitals/price-groups';
import { hospitalQueries } from '@/features/hospitals/queries';
import { useStickyError } from '@/features/hospitals/use-sticky-error';
import { npayQueries } from '@/features/npay/queries';
import type { components } from '@/lib/api/schema';
import { cn } from '@/lib/utils';

import { PriceListSkeleton } from './price-list-skeleton';
import { PriceRowButton } from './price-row-button';

type PriceRow = components['schemas']['HospitalItemPriceResponse'];

const SEARCH_DELAY_MS = 300;

export function PriceList({
  ykiho,
  selectedItem,
  pinned,
  onSelect,
}: {
  ykiho: string;
  selectedItem: string | null;
  /** 들어올 때 고른 항목의 행으로, 아직 불러오지 않은 페이지에 있어도 그 분류의 맨 위에 보인다. */
  pinned: { npayCode: string; rows: readonly PriceRow[] } | null;
  onSelect: (
    code: string,
    variant: VariantSelection,
    variantCount: number,
  ) => void;
}) {
  const t = useTranslations('hospitals.detail.prices');
  const tActions = useTranslations('common.actions');
  const whenOnline = useWhenOnline();
  const [input, setInput] = useState('');
  const [keyword, setKeyword] = useState('');
  const [categoryCode, setCategoryCode] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => setKeyword(input.trim()), SEARCH_DELAY_MS);
    return () => clearTimeout(timer);
  }, [input]);

  const categories = useQuery(npayQueries.categories());

  function handleReset() {
    setInput('');
    setKeyword('');
    setCategoryCode('');
  }
  const condition = {
    ...(keyword && { keyword }),
    ...(categoryCode && { categoryCode }),
  };
  const isFiltered = keyword !== '' || categoryCode !== '';
  const list = useInfiniteQuery({
    ...hospitalQueries.priceList(ykiho, condition),
    placeholderData: keepPreviousData,
  });

  const failure = useStickyError(list.error, () => list.refetch());
  const rows = list.data?.pages.flatMap((page) => page.content) ?? [];
  const total = list.data?.pages[0]?.totalElements ?? 0;
  const groups = groupPriceRows(rows, isFiltered ? null : pinned);

  return (
    <section
      id="prices"
      aria-labelledby="prices-title"
      className="-mx-page flex scroll-mt-14 flex-col gap-4 border-t-[10px] border-surface pt-7 px-page"
    >
      <div className="flex flex-col gap-1">
        <SectionHeader id="prices-title" title={t('title')} />
        <p
          aria-live="polite"
          className="min-h-6 text-body-sm text-text-secondary"
        >
          {list.isSuccess &&
            (isFiltered
              ? t('filteredCount', { count: total })
              : t('count', { count: total }))}
        </p>
        {!selectedItem && (
          <p className="text-caption text-text-tertiary">{t('hint')}</p>
        )}
      </div>

      <div
        role="search"
        aria-label={t('search')}
        className="flex flex-col gap-2 sm:flex-row"
      >
        <label className="flex min-h-12 flex-1 items-center gap-2.5 rounded-lg border border-border bg-surface px-4 focus-within:outline-2 focus-within:outline-focus-ring">
          <span className="sr-only">{t('search')}</span>
          <Search
            aria-hidden="true"
            className="size-5 shrink-0 text-text-tertiary"
          />
          <input
            type="search"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            enterKeyHint="search"
            autoComplete="off"
            placeholder={t('searchPlaceholder')}
            className="min-h-11 w-full min-w-0 bg-transparent text-field text-text-primary outline-none placeholder:text-text-tertiary"
          />
        </label>
        <Select
          aria-label={t('category')}
          aria-busy={categories.isPending || undefined}
          value={categoryCode}
          onValueChange={setCategoryCode}
          className="sm:w-56"
          options={[
            { value: '', label: t('categoryAll') },
            ...(categories.data?.map((category) => ({
              value: category.code,
              label: category.name ?? category.code,
            })) ?? []),
          ]}
        />
      </div>

      {failure.error ? (
        <SectionError
          error={failure.error}
          isRetrying={failure.isRetrying}
          onRetry={() => void failure.retry()}
        />
      ) : list.isPending ? (
        <PriceListSkeleton />
      ) : rows.length === 0 ? (
        <EmptyState
          icon={<SearchX />}
          title={isFiltered ? t('noResultTitle') : t('emptyTitle')}
          description={isFiltered ? t('noResultDescription') : undefined}
          action={
            isFiltered ? (
              <Button variant="tint" size="md" onClick={handleReset}>
                {tActions('reset')}
              </Button>
            ) : undefined
          }
          className="py-10"
        />
      ) : (
        <ul
          aria-busy={list.isPlaceholderData || undefined}
          className={cn(
            'flex flex-col gap-5 transition-opacity',
            list.isPlaceholderData && 'opacity-60',
          )}
        >
          {groups.map((group) => (
            <li key={group.category ?? ''} className="flex flex-col gap-2">
              <h3 className="text-label-bold text-text-secondary">
                {group.category ?? t('otherCategory')}
              </h3>
              <ul className="flex flex-col divide-y divide-hairline">
                {group.rows.map((row, index) => (
                  <li
                    key={`${row.npayCode}-${row.hospitalItemName}-${row.price}-${index}`}
                  >
                    <PriceRowButton
                      row={row}
                      isSelected={row.npayCode === selectedItem}
                      onSelect={(code, variant) =>
                        onSelect(
                          code,
                          variant,
                          rows.filter((r) => r.npayCode === code).length,
                        )
                      }
                    />
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      )}

      {list.hasNextPage && (
        <Button
          variant="outline"
          size="md"
          className="w-full"
          isLoading={list.isFetchingNextPage}
          onClick={whenOnline(
            () => void list.fetchNextPage({ cancelRefetch: false }),
          )}
        >
          {t('more', { shown: rows.length, total })}
        </Button>
      )}

      <p className="flex items-start gap-1.5 text-caption text-text-secondary">
        <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
        {t('source')}
      </p>
    </section>
  );
}
