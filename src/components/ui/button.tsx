'use client';

import { cva, type VariantProps } from 'class-variance-authority';
import { LoaderCircle } from 'lucide-react';
import { Slot } from 'radix-ui';
import type { ComponentProps, MouseEvent } from 'react';

import { cn } from '@/lib/utils';

/** 변형 이름은 Figma M/Button 변형을 따른다. 긴 문구는 줄바꿈되고, 모바일 전체 폭은 className="w-full"로 준다. */
const buttonVariants = cva(
  [
    'relative inline-flex max-w-full shrink-0 items-center justify-center gap-2 rounded-full text-center text-label-bold text-balance',
    /** 누르는 순간 살짝 눌려 들어가 손끝에 반응한다(0.97, 150ms). 움직임 줄이기 설정이면 색만 바뀐다. */
    'transition-[color,background-color,border-color,box-shadow,scale] duration-150 ease-standard active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100',
    'data-loading:pointer-events-none inactive:pointer-events-none inactive:text-text-disabled inactive:shadow-none',
    '[&_svg]:size-5 [&_svg]:shrink-0',
  ],
  {
    variants: {
      variant: {
        primary:
          'bg-primary text-on-primary hover:bg-primary-hover active:bg-primary-pressed inactive:bg-surface-strong',
        tint: 'bg-primary-tint text-primary-text hover:bg-primary-tint-hover active:bg-primary-tint-pressed inactive:bg-surface-strong',
        neutral:
          'bg-surface text-text-primary hover:bg-surface-strong active:bg-border inactive:bg-surface-strong',
        outline:
          'border border-border-strong bg-bg text-text-primary hover:bg-surface active:bg-surface-strong inactive:border-border',
        danger:
          'bg-danger text-on-status hover:bg-danger-hover active:bg-danger-pressed inactive:bg-surface-strong',
        dangerText:
          'bg-surface text-danger hover:bg-surface-strong active:bg-border inactive:bg-surface-strong',
        ghost:
          'text-primary-text hover:bg-primary-tint active:bg-primary-tint-hover',
        onTint:
          'bg-bg text-primary-text hover:bg-surface active:bg-surface-strong inactive:bg-surface-strong',
      },
      size: {
        lg: 'min-h-13 px-5 py-3',
        md: 'min-h-11 px-4 py-2.5',
        sm: 'touch-target min-h-9 px-3 py-1.5',
        /** 모양은 원이어도 누름 영역은 사각형이다(줄 전체가 링크인 목록에서 모서리 누름이 줄 링크로 새지 않게). */
        icon: 'touch-target size-11',
      },
      /** 화면의 대표 행동 하나(페이지 CTA, 하단 고정 버튼)에만 쓴다. */
      elevated: { true: 'shadow-cta-glow', false: '' },
    },
    defaultVariants: { variant: 'primary', size: 'lg', elevated: false },
  },
);

type Click = { at: number; x: number; y: number };

/**
 * 마지막으로 받아들인 누름. 버튼이 아니라 화면 자리로 견준다. 줄이 지워져 올라온 다음 줄의 버튼이나 그 자리에 새로 뜬 버튼에
 * 닿은 둘째 누름도 같은 두 번 누름이다.
 */
let lastClick: Click = { at: -Infinity, x: 0, y: 0 };

/** 같은 자리(손가락 폭 안)를 0.3초 안에 다시 누른 것인지. */
export function isRepeatClick(last: Click, next: Click) {
  return (
    next.at - last.at < 300 &&
    Math.abs(next.x - last.x) < 24 &&
    Math.abs(next.y - last.y) < 24
  );
}

/** 누름을 받아들일지 정하고, 받아들였으면 기억한다. Button이 아닌 토글 버튼도 같은 판정을 쓴다. */
export function acceptClick(event: MouseEvent<HTMLElement>) {
  const click = { at: event.timeStamp, x: event.clientX, y: event.clientY };
  if (isRepeatClick(lastClick, click)) return false;
  lastClick = click;
  return true;
}

export function Button({
  className,
  variant,
  size,
  elevated,
  asChild = false,
  isLoading = false,
  type,
  onClick,
  children,
  ...props
}: ComponentProps<'button'> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
    /** 너비·색·포커스를 유지한 채 스피너를 보여주고 클릭을 막는다. asChild와 함께 쓰지 않는다. */
    isLoading?: boolean;
  }) {
  const classes = cn(buttonVariants({ variant, size, elevated }), className);

  if (asChild) {
    return (
      <Slot.Root
        data-slot="button"
        className={classes}
        onClick={onClick}
        {...props}
      >
        {children}
      </Slot.Root>
    );
  }

  /**
   * disabled로 막으면 포커스가 사라지므로 로딩 중에는 aria-disabled와 클릭 차단을 쓴다.
   * isLoading은 다음 그리기에야 반영되므로, 같은 자리를 연달아 누른 둘째 누름(0.3초 안)도 여기서 버려 중복 전송을 막는다.
   */
  function handleClick(event: MouseEvent<HTMLButtonElement>) {
    if (isLoading || !acceptClick(event)) {
      event.preventDefault();
      return;
    }
    onClick?.(event);
  }

  return (
    <button
      data-slot="button"
      type={type ?? 'button'}
      aria-busy={isLoading || undefined}
      aria-disabled={isLoading || undefined}
      data-loading={isLoading || undefined}
      onClick={handleClick}
      className={classes}
      {...props}
    >
      {isLoading ? (
        <>
          <span className="inline-flex items-center gap-2 opacity-0">
            {children}
          </span>
          <LoaderCircle
            aria-hidden="true"
            data-allow-motion
            className="absolute animate-spin"
          />
        </>
      ) : (
        children
      )}
    </button>
  );
}
