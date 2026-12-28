'use client';

import { useTranslations } from 'next-intl';
import { useId } from 'react';
import type { FieldErrors, UseFormRegister } from 'react-hook-form';

import { FIELD_CLASS } from '@/components/ui/field';
import type { ReviewFormInput } from '@/features/reviews/schemas';
import { cn } from '@/lib/utils';

import { FieldError } from './field-error';

const INPUT = cn(FIELD_CLASS, 'h-12');

/** 선택 입력인 방문일과 결제 금액. 수정(PATCH)은 빈 값을 무시해서, 한 번 넣은 값은 바꿀 수만 있고 지울 수 없다고 미리 알린다. */
export function VisitFields({
  register,
  errors,
  today,
  isEdit,
  isVisitedEmpty,
}: {
  register: UseFormRegister<ReviewFormInput>;
  errors: FieldErrors<ReviewFormInput>;
  today: string;
  isEdit: boolean;
  /** 날짜가 비었으면 브라우저의 "연도. 월. 일."을 자리표시 색으로 낮춘다. */
  isVisitedEmpty: boolean;
}) {
  const t = useTranslations('reviews.form');
  const id = useId();
  const visitedError = errors.visitedOn?.message;
  const paidError = errors.paidAmount?.message;
  const describe = (field: string, error: string | undefined) =>
    `${id}-hint${error ? ` ${id}-${field}-error` : ''}`;

  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="mb-1 text-label-bold">{t('visitTitle')}</legend>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="flex min-w-0 flex-col gap-2">
          <label htmlFor={`${id}-visited`} className="text-label">
            {t('visitedOn')}
          </label>
          <input
            id={`${id}-visited`}
            type="date"
            max={today}
            aria-invalid={visitedError ? true : undefined}
            aria-describedby={describe('visited', visitedError)}
            /** iOS는 날짜 값을 가운데에 두고 칸을 줄여서 모양을 끄고 왼쪽에 맞춘다. 누르면 뜨는 선택기는 그대로다. */
            className={cn(
              INPUT,
              'appearance-none text-left tabular-nums [&::-webkit-date-and-time-value]:text-left',
              isVisitedEmpty && 'text-text-tertiary focus:text-text-primary',
            )}
            {...register('visitedOn')}
          />
          <FieldError id={`${id}-visited-error`} message={visitedError} />
        </div>
        <div className="flex min-w-0 flex-col gap-2">
          <label htmlFor={`${id}-paid`} className="text-label">
            {t('paidAmount')}
          </label>
          <input
            id={`${id}-paid`}
            type="text"
            inputMode="numeric"
            autoComplete="off"
            maxLength={11}
            placeholder={t('paidAmountPlaceholder')}
            aria-invalid={paidError ? true : undefined}
            aria-describedby={describe('paid', paidError)}
            className={cn(INPUT, 'tabular-nums')}
            {...register('paidAmount')}
          />
          <FieldError id={`${id}-paid-error`} message={paidError} />
        </div>
      </div>
      <p id={`${id}-hint`} className="text-body-sm text-text-secondary">
        {isEdit ? t('visitHintEdit') : t('visitHint')}
      </p>
    </fieldset>
  );
}
