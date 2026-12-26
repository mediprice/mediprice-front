'use client';

import { Search, X } from 'lucide-react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';

import { HOME_CATEGORIES, type HomeCategoryId } from '@/features/npay/catalog';
import { cn } from '@/lib/utils';

/**
 * 지도 탭 위쪽 줄: 이름 검색(검색 화면으로)과 분야 칩. 항목을 정해 들어왔으면 칩 대신 그 항목 이름과 지우기가 있다.
 * floating은 모바일 지도 위에 떠 있는 모양, panel은 데스크톱 왼쪽 패널 안의 모양이다.
 */
export function MapOverlayBar({
  variant,
  item,
  itemName,
  field,
  onFieldChange,
  onClearItem,
  className,
}: {
  variant: 'floating' | 'panel';
  item: string | null;
  itemName: string | null;
  field: HomeCategoryId | null;
  onFieldChange: (field: HomeCategoryId | null) => void;
  onClearItem: () => void;
  className?: string;
}) {
  const t = useTranslations('map.tab');
  const tField = useTranslations('home.categories');
  const isFloating = variant === 'floating';
  const pill = cn(
    'flex min-h-10 shrink-0 items-center gap-1.5 rounded-full px-4 text-label whitespace-nowrap',
    isFloating ? 'bg-bg shadow-float' : 'border border-border bg-bg',
  );
  /** 지도 위에서는 연파랑이 묻혀 진한 파랑으로 채우고, 패널 안에서는 Chip과 같은 연파랑이다. */
  const on = isFloating
    ? 'bg-primary text-label-bold text-on-primary'
    : 'border-primary bg-primary-tint text-label-bold text-primary-text';
  const chips: { id: HomeCategoryId | null; label: string }[] = [
    { id: null, label: t('allFields') },
    ...HOME_CATEGORIES.map(({ id }) => ({ id, label: tField(id) })),
  ];

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <Link
        href="/search"
        className={cn(
          'flex min-h-12 items-center gap-2.5 rounded-full px-4 text-field text-text-tertiary',
          isFloating ? 'bg-bg shadow-float' : 'border border-border bg-bg',
        )}
      >
        <Search
          aria-hidden="true"
          className="size-5 shrink-0"
          strokeWidth={1.75}
        />
        {t('searchPlaceholder')}
      </Link>
      {item ? (
        <div className="flex">
          <span className={cn(pill, on, 'pr-1')}>
            {itemName ?? t('itemFallback')}
            <button
              type="button"
              onClick={onClearItem}
              aria-label={t('clearItem', {
                name: itemName ?? t('itemFallback'),
              })}
              className={cn(
                'flex size-8 items-center justify-center rounded-full',
                isFloating ? 'hover:bg-bg/15' : 'hover:bg-primary-tint-pressed',
              )}
            >
              <X aria-hidden="true" className="size-4" strokeWidth={2} />
            </button>
          </span>
        </div>
      ) : (
        <div
          role="group"
          aria-label={t('fieldsLabel')}
          className={cn(
            'flex [scrollbar-width:none] gap-1.5 overflow-x-auto',
            isFloating ? '-mx-page px-page pb-1' : 'flex-wrap',
          )}
        >
          {chips.map((chip) => {
            const isOn = chip.id === field;
            return (
              <button
                key={chip.id ?? 'all'}
                type="button"
                aria-pressed={isOn}
                onClick={() => onFieldChange(chip.id)}
                className={cn(pill, isOn && on)}
              >
                {chip.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
