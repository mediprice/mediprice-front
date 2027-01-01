'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { useId } from 'react';
import { useForm, useWatch } from 'react-hook-form';

import { Button } from '@/components/ui/button';
import { FIELD_CLASS } from '@/components/ui/field';
import { claimMutations } from '@/features/claims/queries';
import {
  claimFormErrorKey,
  OBJECTION_CONTENT_MAX,
  type ObjectionForm as ObjectionFormValues,
  objectionFormSchema,
} from '@/features/claims/schemas';
import { errorMessageKey } from '@/lib/api/error-message';
import { ApiError } from '@/lib/api/errors';
import { cn } from '@/lib/utils';

export type ObjectionOutcome = 'done' | 'already' | 'closed';

/** 이미 요청했거나(409) 처리가 끝났으면(404 ACTIVE_CLAIM_NOT_FOUND) 실패가 아니라 결과로 보여 준다. */
function outcomeOf(error: unknown): ObjectionOutcome | null {
  if (!(error instanceof ApiError)) return null;
  if (error.code === 'CLAIM_OBJECTION_ALREADY_SUBMITTED') return 'already';
  if (error.code === 'ACTIVE_CLAIM_NOT_FOUND') return 'closed';
  return null;
}

export function ObjectionForm({
  reviewId,
  onOutcome,
}: {
  reviewId: number;
  onOutcome: (outcome: ObjectionOutcome) => void;
}) {
  const t = useTranslations('claims.objection');
  const tErrors = useTranslations('claims.errors');
  const tApiErrors = useTranslations('errors');
  const id = useId();
  const queryClient = useQueryClient();
  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ObjectionFormValues>({
    resolver: zodResolver(objectionFormSchema),
    defaultValues: { content: '' },
  });
  const content = useWatch({ control, name: 'content' });
  const object = useMutation(claimMutations.object(queryClient, reviewId));
  const error = errors.content?.message;

  return (
    <form
      noValidate
      onSubmit={handleSubmit((form) =>
        object.mutate(form, {
          onSuccess: () => onOutcome('done'),
          onError: (error) => {
            const outcome = outcomeOf(error);
            if (outcome) onOutcome(outcome);
          },
        }),
      )}
      className="flex flex-col gap-4"
    >
      <p className="text-body text-text-secondary">{t('description')}</p>
      <div className="flex flex-col gap-2">
        <label htmlFor={`${id}-content`} className="text-label-bold">
          {t('content')}
        </label>
        <textarea
          id={`${id}-content`}
          rows={5}
          maxLength={OBJECTION_CONTENT_MAX}
          placeholder={t('placeholder')}
          aria-invalid={error ? true : undefined}
          aria-describedby={`${id}-count${error ? ` ${id}-error` : ''}`}
          className={cn(FIELD_CLASS, 'min-h-32 py-3')}
          {...register('content')}
        />
        <div className="flex items-start justify-between gap-3">
          {error ? (
            <p id={`${id}-error`} className="text-body-sm text-danger">
              {tErrors(claimFormErrorKey(error))}
            </p>
          ) : (
            <span />
          )}
          <p
            id={`${id}-count`}
            className="shrink-0 text-caption text-text-secondary tabular-nums"
          >
            {t('count', {
              count: content.trim().length,
              max: OBJECTION_CONTENT_MAX,
            })}
          </p>
        </div>
      </div>
      {object.isError && !outcomeOf(object.error) && (
        <p
          role="alert"
          className="rounded-lg bg-danger-tint px-4 py-3 text-body-sm text-danger"
        >
          {tApiErrors(errorMessageKey(object.error))}
        </p>
      )}
      <Button
        type="submit"
        size="lg"
        isLoading={object.isPending}
        className="w-full"
      >
        {t('submit')}
      </Button>
    </form>
  );
}
