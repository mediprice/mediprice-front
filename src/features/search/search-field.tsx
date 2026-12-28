'use client';

import { ArrowRight, Search } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { RecentItemChips } from '@/features/recent-items/components/recent-item-chips';
import { cn } from '@/lib/utils';

/** 검색어 한 줄(회색 알약). 홈과 검색 화면이 같은 모양을 쓴다. 양식과 오류 문장은 쓰는 쪽이 둔다. */
export function SearchField({
  defaultValue,
  errorId,
  isKeywordMissing,
  onInput,
  autoFocus,
  className,
  submitClassName,
}: {
  defaultValue?: string;
  errorId: string;
  isKeywordMissing: boolean;
  onInput: () => void;
  autoFocus?: boolean;
  className?: string;
  submitClassName?: string;
}) {
  const t = useTranslations('search.form');
  /** 최근 본 항목은 검색창에 들어와 있고 아직 아무것도 쓰지 않았을 때만 창 아래에 띄운다. */
  const [isFocused, setIsFocused] = useState(Boolean(autoFocus));
  const [hasText, setHasText] = useState(Boolean(defaultValue));
  return (
    <div
      onFocus={() => setIsFocused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget))
          setIsFocused(false);
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape') setIsFocused(false);
      }}
      className={cn(
        'relative flex min-h-12 items-center gap-2 rounded-full bg-surface-strong pr-1.5 pl-4 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-focus-ring',
        className,
      )}
    >
      <label className="flex min-w-0 flex-1 items-center gap-2.5">
        <span className="sr-only">{t('keyword')}</span>
        <Search
          aria-hidden="true"
          className="size-5 shrink-0 text-text-tertiary"
        />
        <input
          name="q"
          type="search"
          defaultValue={defaultValue}
          autoFocus={autoFocus}
          onInput={(event) => {
            setHasText(event.currentTarget.value !== '');
            onInput();
          }}
          aria-invalid={isKeywordMissing || undefined}
          aria-describedby={isKeywordMissing ? errorId : undefined}
          enterKeyHint="search"
          autoComplete="off"
          placeholder={t('keywordPlaceholder')}
          className="min-h-11 w-full min-w-0 bg-transparent text-field text-text-primary outline-none placeholder:text-text-tertiary"
        />
      </label>
      <Button
        type="submit"
        size="icon"
        variant="tint"
        aria-label={t('submit')}
        className={cn('touch-target size-9 rounded-full', submitClassName)}
      >
        <ArrowRight aria-hidden="true" />
      </Button>
      {isFocused && !hasText && (
        /** 칩을 누르는 동안 검색창이 포커스를 잃어 목록이 먼저 닫히지 않게 한다. */
        <div
          onMouseDown={(event) => event.preventDefault()}
          className="absolute inset-x-0 top-full z-(--z-header) pt-2"
        >
          <RecentItemChips className="animate-in rounded-2xl border border-hairline bg-bg p-4 shadow-float duration-200 ease-enter fade-in-0 slide-in-from-top-1 dark:bg-surface" />
        </div>
      )}
    </div>
  );
}
