'use client';

import { useTranslations } from 'next-intl';
import type { ComponentProps } from 'react';

import { FIELD_CLASS } from '@/components/ui/field';
import { REVIEW_CONTENT_MAX } from '@/features/reviews/schemas';
import { cn } from '@/lib/utils';

import { FieldError } from './field-error';

export function ReviewContentField({
  id,
  text,
  error,
  ...props
}: Omit<ComponentProps<'textarea'>, 'id'> & {
  id: string;
  /** 글자 수 표시에만 쓰고, 입력은 register로 받는다. */
  text: string;
  error?: string;
}) {
  const t = useTranslations('reviews.form');
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-label-bold">
        {t('content')}
      </label>
      <textarea
        id={id}
        rows={7}
        maxLength={REVIEW_CONTENT_MAX}
        placeholder={t('contentPlaceholder')}
        aria-invalid={error ? true : undefined}
        aria-describedby={`${id}-hint${error ? ` ${id}-error` : ''}`}
        className={cn(FIELD_CLASS, 'min-h-44 py-3.5')}
        {...props}
      />
      <div
        id={`${id}-hint`}
        className="flex flex-wrap items-start justify-between gap-x-4 text-caption text-text-secondary"
      >
        <span>{t('contentRange')}</span>
        <span aria-hidden="true" className="ml-auto tabular-nums">
          {t('contentCount', {
            count: text.length,
            max: REVIEW_CONTENT_MAX,
          })}
        </span>
        <span className="sr-only">
          {t('contentCountLabel', {
            count: text.length,
            max: REVIEW_CONTENT_MAX,
          })}
        </span>
      </div>
      <FieldError id={`${id}-error`} message={error} />
    </div>
  );
}
