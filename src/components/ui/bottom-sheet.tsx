'use client';

import { useTranslations } from 'next-intl';
import {
  type KeyboardEvent,
  type ReactNode,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';

import { cn } from '@/lib/utils';

import {
  nextSnapOnTap,
  type SheetLayout,
  type SheetSnap,
  sheetTop,
  stepSnap,
} from './sheet-snap';
import { useSheetDrag } from './use-sheet-drag';

export type { SheetSnap } from './sheet-snap';

/** 반 높이에서 시트가 차지하는 비율이며, 지도는 이만큼 아래가 가려진다. */
export const HALF_RATIO = 0.52;

const INSET = {
  'tab-bar': 'h-[calc(var(--spacing-tab-bar)+env(safe-area-inset-bottom,0px))]',
  'action-bar': 'h-[calc(4.5rem+env(safe-area-inset-bottom,0px))]',
  none: 'h-0',
} as const;

function isStatic(element: HTMLElement | null) {
  return element !== null && getComputedStyle(element).position === 'static';
}

/** 모바일 지도 위 시트로, 숨김·반·전체 세 높이를 끌기·누르기·위아래 화살표로 오간다. */
export function BottomSheet({
  map,
  header,
  children,
  snap: controlledSnap,
  defaultSnap = 'peek',
  onSnapChange,
  bottomInset = 'none',
  scrollRef,
  label,
  className,
  classNames,
}: {
  map: ReactNode;
  /** 숨김일 때도 보이는 머리. */
  header: ReactNode;
  children: ReactNode;
  snap?: SheetSnap;
  defaultSnap?: SheetSnap;
  onSnapChange?: (snap: SheetSnap) => void;
  /** 시트 아래를 가리는 고정 줄(하단 탭바·행동 줄)만큼 내용을 띄운다. */
  bottomInset?: keyof typeof INSET;
  /** 구역 탭처럼 시트 안 스크롤 위치를 읽는 쪽에 스크롤 영역을 넘긴다. */
  scrollRef?: (element: HTMLDivElement | null) => void;
  /** 시트 영역 이름(스크린 리더). */
  label?: string;
  className?: string;
  /** 넓은 화면에서 시트를 풀어 평범한 흐름으로 그릴 때(lg:static 등) 부분별로 덧붙일 클래스. */
  classNames?: {
    map?: string;
    section?: string;
    head?: string;
    handle?: string;
    scroller?: string;
    inset?: string;
  };
}) {
  const t = useTranslations('common.sheet');
  const [innerSnap, setInnerSnap] = useState<SheetSnap>(defaultSnap);
  const snap = controlledSnap ?? innerSnap;
  const [layout, setLayout] = useState<SheetLayout | null>(null);
  /** 시트가 풀려(static) 지도가 옆에 다 보이는지는 그릴 때 써야 해서 잰 값을 상태로 둔다. */
  const [isMapBeside, setIsMapBeside] = useState(true);
  const container = useRef<HTMLDivElement>(null);
  const head = useRef<HTMLDivElement>(null);
  const inset = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const section = useRef<HTMLElement>(null);

  const change = (next: SheetSnap) => {
    if (controlledSnap === undefined) setInnerSnap(next);
    onSnapChange?.(next);
  };

  useLayoutEffect(() => {
    const measure = () => {
      const height = container.current?.clientHeight ?? 0;
      const peek =
        (head.current?.offsetHeight ?? 0) + (inset.current?.offsetHeight ?? 0);
      setLayout({ height, peek, halfRatio: HALF_RATIO });
      setIsMapBeside(isStatic(section.current));
    };
    measure();
    const observer = new ResizeObserver(measure);
    for (const element of [container.current, head.current]) {
      if (element) observer.observe(element);
    }
    return () => observer.disconnect();
  }, []);

  const restingTop = layout ? sheetTop(snap, layout) : null;
  /** 넓은 화면에서 lg 클래스로 시트를 평범한 흐름(static)으로 풀었으면 끌기를 모두 끄고 스크롤에 맡긴다. */
  const isDocked = () => isStatic(section.current);
  const { dragTop, handlePointerDown, move, end } = useSheetDrag({
    snap,
    layout,
    restingTop,
    scroller,
    isDocked,
    change,
  });

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === 'ArrowUp') change(stepSnap(snap, 1));
    else if (event.key === 'ArrowDown') change(stepSnap(snap, -1));
    else return;
    event.preventDefault();
  }

  const top = dragTop ?? restingTop;
  return (
    <div
      ref={container}
      /** hidden 대신 clip을 써서 `#reviews` 같은 주소로 브라우저가 스크롤해도 시트가 위로 잘리지 않게 한다. */
      className={cn('relative min-h-0 flex-1 overflow-clip', className)}
    >
      <section
        ref={section}
        aria-label={label}
        className={cn(
          'absolute inset-x-0 bottom-0 z-10 flex flex-col rounded-t-3xl bg-bg shadow-sheet',
          dragTop === null &&
            'transition-[top] duration-250 ease-standard motion-reduce:transition-none',
          top === null &&
            (snap === 'full'
              ? 'top-0'
              : snap === 'half'
                ? 'top-[48%]'
                : 'top-[calc(100%-8rem)]'),
          classNames?.section,
        )}
        style={top === null ? undefined : { top }}
      >
        <div
          ref={head}
          onPointerDown={handlePointerDown}
          onPointerMove={(event) => move(event.clientY)}
          onPointerUp={() => end(true)}
          onPointerCancel={() => end(false)}
          className={cn('shrink-0 touch-none select-none', classNames?.head)}
        >
          <button
            type="button"
            data-sheet-handle
            aria-label={snap === 'full' ? t('collapse') : t('expand')}
            aria-expanded={snap === 'full'}
            onKeyDown={handleKeyDown}
            onClick={(event) => {
              /** 포인터 누름은 위의 onPointerUp이 처리하므로 키보드(Enter·Space)만 여기서 받는다. */
              if (event.detail === 0) change(nextSnapOnTap(snap));
            }}
            className={cn(
              'flex h-6 w-full items-center justify-center -outline-offset-2',
              classNames?.handle,
            )}
          >
            <span
              aria-hidden="true"
              className="h-1 w-10 rounded-full bg-border-strong/60"
            />
          </button>
          {header}
        </div>
        <div
          ref={(element) => {
            scroller.current = element;
            scrollRef?.(element);
          }}
          /** 숨김 높이에서 키보드 포커스가 내용으로 들어오면 고정 줄 뒤에 가리지 않게 반 높이로 편다. */
          onFocus={(event) => {
            if (
              snap === 'peek' &&
              !isDocked() &&
              event.target.matches(':focus-visible')
            )
              change('half');
          }}
          className={cn(
            'min-h-0 flex-1 overscroll-contain',
            snap === 'peek' && dragTop === null
              ? 'overflow-hidden'
              : 'overflow-y-auto',
            classNames?.scroller,
          )}
        >
          {children}
        </div>
        <div
          ref={inset}
          aria-hidden="true"
          className={cn('shrink-0', INSET[bottomInset], classNames?.inset)}
        />
      </section>
      {/* 키보드·스크린 리더가 본문을 먼저 지나도록 지도는 시트 뒤에 둔다(겹침은 z-index로). */}
      <div
        /** 다 펼친 시트가 가린 지도 버튼(확대·축소 등)에 키보드 포커스가 가지 않게 그동안 지도를 끈다. */
        inert={snap === 'full' && !isMapBeside && dragTop === null}
        className={cn('absolute inset-0', classNames?.map)}
      >
        {map}
      </div>
    </div>
  );
}
