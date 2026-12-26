import { useTranslations } from 'next-intl';
import type { ComponentProps } from 'react';

import { FIELD_CLASS } from '@/components/ui/field';
import { claimFormErrorKey } from '@/features/claims/schemas';
import { cn } from '@/lib/utils';

/** 한 줄 입력 칸. 안내 문구는 항상 보이고, 오류는 그 아래에 붙는다. */
export function ClaimTextField({
  id,
  label,
  hint,
  error,
  ...props
}: Omit<ComponentProps<'input'>, 'id'> & {
  id: string;
  label: string;
  hint?: string;
  /** zod·서버 오류 메시지(키). */
  error?: string;
}) {
  const t = useTranslations('claims.errors');
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`]
    .filter(Boolean)
    .join(' ');
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-label-bold">
        {label}
      </label>
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy || undefined}
        className={cn(FIELD_CLASS, 'h-12')}
        {...props}
      />
      {hint && (
        <p id={`${id}-hint`} className="text-body-sm text-text-secondary">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="text-body-sm text-danger">
          {t(claimFormErrorKey(error))}
        </p>
      )}
    </div>
  );
}
