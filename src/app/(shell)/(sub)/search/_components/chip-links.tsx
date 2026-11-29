import type { Route } from 'next';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import {
  type ComponentProps,
  type ReactNode,
  useCallback,
  useState,
} from 'react';

import { Chip } from '@/components/ui/chip';
import { cn } from '@/lib/utils';

type ChipLink = {
  key: string;
  label: string;
  href: ComponentProps<typeof Link<Route>>['href'];
  isSelected?: boolean;
};

/** 분류를 고르는 칩 줄. 모바일은 가로로 밀고 오른쪽 끝을 흐리게 해 더 있음을 알린다(끝까지 밀면 여백만 흐려진다). lg부터 줄바꿈한다. */
export function ChipLinks({
  label,
  chips,
  extra,
  note,
  collapseAfter,
}: {
  label: string;
  chips: ChipLink[];
  /** 줄 끝에 덧붙일 칩(예: '잘 모르겠어요'). */
  extra?: ReactNode;
  /** 줄 아래 한 줄 안내(예: 고른 칩의 설명). */
  note?: ReactNode;
  /** 데스크톱에서 칩이 여러 줄로 쌓이지 않게 이 개수까지만 보이고 "더 보기"로 펼친다(고른 칩은 늘 보인다). 모바일은 가로로 밀어 본다. */
  collapseAfter?: number;
}) {
  const t = useTranslations('search.category');
  const [isExpanded, setIsExpanded] = useState(false);
  const hiddenCount =
    collapseAfter !== undefined && !isExpanded
      ? Math.max(0, chips.length - collapseAfter)
      : 0;
  const selectedKey = chips.find((chip) => chip.isSelected)?.key;
  /** 모바일 가로 줄에서 고른 칩이 화면 밖에 있으면 줄만 밀어 보이게 한다(페이지는 움직이지 않는다). */
  const revealSelected = useCallback(
    (list: HTMLUListElement | null) => {
      const selected = list?.querySelector('[aria-current="page"]');
      if (!list || !selected || selectedKey === undefined) return;
      const listBox = list.getBoundingClientRect();
      const chipBox = selected.getBoundingClientRect();
      if (chipBox.left >= listBox.left && chipBox.right <= listBox.right) {
        return;
      }
      list.scrollLeft += chipBox.left - listBox.left - listBox.width / 3;
    },
    [selectedKey],
  );

  return (
    <div className="space-y-2 pt-2">
      <h2 className="text-label-bold text-text-secondary">{label}</h2>
      <ul
        ref={revealSelected}
        className="-mx-page flex [scrollbar-width:none] gap-2 overflow-x-auto mask-r-from-[calc(100%-2rem)] py-1 px-page pr-8 lg:mx-0 lg:flex-wrap lg:overflow-visible lg:mask-none lg:px-0"
      >
        {chips.map((chip, index) => (
          <li
            key={chip.key}
            className={cn(
              'shrink-0',
              hiddenCount > 0 &&
                collapseAfter !== undefined &&
                index >= collapseAfter &&
                !chip.isSelected &&
                'lg:hidden',
            )}
          >
            <Chip asChild selected={chip.isSelected ?? false}>
              <Link
                href={chip.href}
                aria-current={chip.isSelected ? 'page' : undefined}
              >
                {chip.label}
              </Link>
            </Chip>
          </li>
        ))}
        {hiddenCount > 0 && (
          <li className="hidden shrink-0 lg:block">
            <Chip type="button" onClick={() => setIsExpanded(true)}>
              {t('showMore', { count: hiddenCount })}
            </Chip>
          </li>
        )}
        {extra && <li className="shrink-0">{extra}</li>}
      </ul>
      {note}
    </div>
  );
}
