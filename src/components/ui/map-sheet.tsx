'use client';

import { useTranslations } from 'next-intl';
import {
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  useRef,
  useState,
} from 'react';

import { cn } from '@/lib/utils';

/** 시트가 가리는 화면 비율(아래에서부터). 0: 지도를 넓게, 1: 반씩, 2: 목록을 넓게. */
const SNAPS = [0.42, 0.62, 0.92] as const;
type Snap = 0 | 1 | 2;

/**
 * 모바일 지도 위에 끌어 올리는 목록 시트. 손잡이를 끌거나 누르거나(한 단계씩) 위·아래 화살표로 높이를 바꾼다.
 * 지도는 시트 뒤 전체를 쓰고, 시트 안 내용은 따로 스크롤한다.
 */
export function MapSheet({
  map,
  header,
  children,
  initialSnap = 0,
  className,
}: {
  map: ReactNode;
  /** 시트 손잡이 아래에 고정되는 줄(정렬·반경 등). */
  header?: ReactNode;
  children: ReactNode;
  initialSnap?: Snap;
  className?: string;
}) {
  const t = useTranslations('common.sheet');
  const [snap, setSnap] = useState<Snap>(initialSnap);
  const [dragOffset, setDragOffset] = useState<number | null>(null);
  const container = useRef<HTMLDivElement>(null);
  const dragStart = useRef<{ y: number; moved: boolean } | null>(null);

  const step = (delta: 1 | -1) =>
    setSnap((current) => Math.min(2, Math.max(0, current + delta)) as Snap);

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === 'ArrowUp') step(1);
    else if (event.key === 'ArrowDown') step(-1);
    else return;
    event.preventDefault();
  }

  function handlePointerDown(event: PointerEvent<HTMLButtonElement>) {
    dragStart.current = { y: event.clientY, moved: false };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function handlePointerMove(event: PointerEvent<HTMLButtonElement>) {
    if (!dragStart.current) return;
    const offset = event.clientY - dragStart.current.y;
    if (Math.abs(offset) > 4) dragStart.current.moved = true;
    setDragOffset(offset);
  }

  function handlePointerUp(event: PointerEvent<HTMLButtonElement>) {
    const start = dragStart.current;
    dragStart.current = null;
    setDragOffset(null);
    if (!start) return;
    if (!start.moved) {
      setSnap((current) => (current === 2 ? 0 : ((current + 1) as Snap)));
      return;
    }
    const height = container.current?.clientHeight ?? 1;
    const visible = SNAPS[snap] - (event.clientY - start.y) / height;
    const nearest = SNAPS.reduce<Snap>(
      (best, value, index) =>
        Math.abs(value - visible) < Math.abs(SNAPS[best] - visible)
          ? (index as Snap)
          : best,
      0,
    );
    setSnap(nearest);
  }

  const top = `calc(${(1 - SNAPS[snap]) * 100}% + ${dragOffset ?? 0}px)`;
  return (
    <div
      ref={container}
      className={cn('relative min-h-0 flex-1 overflow-hidden', className)}
    >
      <div className="absolute inset-x-0 top-0 h-[60%]">{map}</div>
      <section
        className={cn(
          'absolute inset-x-0 bottom-0 flex flex-col rounded-t-3xl bg-surface shadow-sheet',
          dragOffset === null &&
            'transition-[top] duration-200 ease-standard motion-reduce:transition-none',
        )}
        style={{ top }}
      >
        <button
          type="button"
          aria-label={snap === 2 ? t('collapse') : t('expand')}
          aria-expanded={snap === 2}
          onKeyDown={handleKeyDown}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={() => {
            dragStart.current = null;
            setDragOffset(null);
          }}
          className="flex h-6 w-full shrink-0 touch-none items-center justify-center"
        >
          <span
            aria-hidden="true"
            className="h-1 w-10 rounded-full bg-border-strong/50"
          />
        </button>
        {header && <div className="shrink-0 px-4 pb-2">{header}</div>}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 pb-[calc(var(--spacing-tab-bar)+1rem)]">
          {children}
        </div>
      </section>
    </div>
  );
}
