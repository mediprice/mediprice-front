'use client';

import { Check, ChevronDown } from 'lucide-react';
import { Select as RadixSelect } from 'radix-ui';

import { cn } from '@/lib/utils';

export type SelectOption = { value: string; label: string };

/** Radix Select는 빈 문자열을 값으로 쓸 수 없어 "전체"처럼 비어 있는 선택을 이 값으로 바꿔 다룬다. */
const EMPTY = '__all__';

/**
 * 브라우저 기본 셀렉트 대신 쓰는 고르기(시안 C). 둥근 칸을 누르면 목록이 떠서 고른 항목에 체크가 보인다.
 * name을 주면 폼 제출 값도 함께 보낸다. 빈 문자열("전체")도 값으로 쓸 수 있다.
 */
export function Select({
  id,
  name,
  value,
  defaultValue,
  onValueChange,
  options,
  disabled,
  variant = 'field',
  className,
  ...aria
}: {
  id?: string;
  name?: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  options: readonly SelectOption[];
  disabled?: boolean;
  /** field: 입력과 같은 회색 칸(FIELD_CLASS와 같은 모양), bare: 검색 띠 안처럼 테두리 없이. */
  variant?: 'field' | 'bare';
  className?: string;
  'aria-label'?: string;
  'aria-labelledby'?: string;
  'aria-describedby'?: string;
  'aria-busy'?: boolean;
}) {
  const toInner = (raw: string | undefined) =>
    raw === undefined ? undefined : raw === '' ? EMPTY : raw;
  return (
    <RadixSelect.Root
      name={name}
      value={toInner(value)}
      defaultValue={toInner(defaultValue)}
      onValueChange={(next) => onValueChange?.(next === EMPTY ? '' : next)}
      disabled={disabled}
    >
      <RadixSelect.Trigger
        id={id}
        {...aria}
        className={cn(
          'flex min-h-12 w-full min-w-0 items-center justify-between gap-2 text-left text-field text-text-primary focus-visible:outline-2 focus-visible:outline-focus-ring data-disabled:text-text-disabled data-placeholder:text-text-tertiary',
          variant === 'field'
            ? 'rounded-lg border border-border bg-surface px-4 hover:bg-surface-strong active:bg-surface-strong data-[state=open]:border-primary'
            : 'rounded-lg bg-transparent px-0',
          className,
        )}
      >
        <span className="min-w-0 truncate">
          {/** 값을 부모가 쥐고 있으면 이름을 바로 그려, 스크립트가 붙기 전에도 칸이 비어 보이지 않게 한다. */}
          <RadixSelect.Value>
            {value === undefined
              ? undefined
              : options.find((option) => option.value === value)?.label}
          </RadixSelect.Value>
        </span>
        <RadixSelect.Icon asChild>
          <ChevronDown
            aria-hidden="true"
            className="size-5 shrink-0 text-text-tertiary"
          />
        </RadixSelect.Icon>
      </RadixSelect.Trigger>
      <RadixSelect.Portal>
        <RadixSelect.Content
          position="popper"
          sideOffset={6}
          className="z-(--z-overlay) max-h-[min(22rem,var(--radix-select-content-available-height))] min-w-(--radix-select-trigger-width) overflow-hidden rounded-2xl border border-border bg-bg shadow-float data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0"
        >
          <RadixSelect.Viewport className="p-1.5">
            {options.map((option) => (
              <RadixSelect.Item
                key={option.value || EMPTY}
                value={option.value || EMPTY}
                className="relative flex min-h-11 cursor-pointer items-center rounded-xl py-2 pr-10 pl-3 text-body outline-none select-none data-highlighted:bg-surface data-[state=checked]:font-semibold data-[state=checked]:text-primary-text"
              >
                <RadixSelect.ItemText>{option.label}</RadixSelect.ItemText>
                <RadixSelect.ItemIndicator className="absolute right-3">
                  <Check aria-hidden="true" className="size-5" />
                </RadixSelect.ItemIndicator>
              </RadixSelect.Item>
            ))}
          </RadixSelect.Viewport>
        </RadixSelect.Content>
      </RadixSelect.Portal>
    </RadixSelect.Root>
  );
}
