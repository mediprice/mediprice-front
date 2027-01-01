'use client';

import { type ReactNode, useId } from 'react';

import { Select, type SelectOption } from '@/components/ui/select';

export function FilterSelect({
  label,
  hint,
  status,
  value,
  onValueChange,
  options,
  disabled,
}: {
  label: string;
  hint?: ReactNode;
  status?: string;
  value: string;
  onValueChange: (value: string) => void;
  options: readonly SelectOption[];
  disabled?: boolean;
}) {
  const id = useId();
  const describedBy = [hint && `${id}-hint`, status && `${id}-status`]
    .filter(Boolean)
    .join(' ');
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-label-bold">
        {label}
      </label>
      <Select
        id={id}
        aria-describedby={describedBy || undefined}
        value={value}
        onValueChange={onValueChange}
        options={options}
        disabled={disabled}
      />
      {hint && (
        <p id={`${id}-hint`} className="text-body-sm text-text-tertiary">
          {hint}
        </p>
      )}
      {status && (
        <p
          id={`${id}-status`}
          role="status"
          className="text-body-sm text-text-tertiary"
        >
          {status}
        </p>
      )}
    </div>
  );
}
