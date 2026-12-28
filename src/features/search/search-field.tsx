'use client';

import { ArrowRight, Search } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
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
  return (
    <div
      className={cn(
        'flex min-h-12 items-center gap-2 rounded-full bg-surface-strong pr-1.5 pl-4 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-focus-ring',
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
          onInput={onInput}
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
    </div>
  );
}
