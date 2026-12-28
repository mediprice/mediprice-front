'use client';

import { useTranslations } from 'next-intl';
import {
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';

import { cn } from '@/lib/utils';

import {
  nextSnapOnTap,
  settleSnap,
  type SheetLayout,
  type SheetSnap,
  sheetTop,
  shouldDragSheet,
  stepSnap,
} from './sheet-snap';

export type { SheetSnap } from './sheet-snap';

/** 반 높이일 때 시트가 차지하는 비율. 지도는 이만큼 아래가 가려진다. */
export const HALF_RATIO = 0.52;
/** 이만큼 움직이기 전에는 누르기로 본다(px). */
const TAP_SLOP = 6;

const INSET = {
  'tab-bar': 'h-[calc(var(--spacing-tab-bar)+env(safe-area-inset-bottom,0px))]',
  'action-bar': 'h-[calc(4.5rem+env(safe-area-inset-bottom,0px))]',
  none: 'h-0',
} as const;

type Drag = {
  startY: number;
  startTop: number;
  lastY: number;
  lastTime: number;
  velocity: number;
  moved: boolean;
};

/**
 * 모바일 지도 위 시트. 숨김(머리만)·반·전체 세 높이를 손잡이·머리를 끌거나 눌러서, 또는 위·아래 화살표로 오간다.
 * 내용이 맨 위일 때 아래로 끌면 시트가 내려가고, 다 펼치기 전에 위로 끌면 시트부터 올라간다(지도 앱과 같은 손짓).
 * snap을 주면 부모가 높이를 정하고, 아니면 스스로 기억한다. 숨김 높이에서 키보드 포커스가 내용으로 들어오면
 * 고정 줄 뒤에 가리지 않게 반 높이로 편다.
 */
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
  /** 시트 안 스크롤 영역. 구역 탭처럼 스크롤 위치를 읽는 쪽에 넘긴다. */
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
  const [dragTop, setDragTop] = useState<number | null>(null);
  /** 넓은 화면에서 시트가 풀려(static) 지도가 옆에 다 보이는지. 그릴 때 써야 해서 잰 값을 둔다. */
  const [isMapBeside, setIsMapBeside] = useState(true);
  const container = useRef<HTMLDivElement>(null);
  const head = useRef<HTMLDivElement>(null);
  const inset = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const section = useRef<HTMLElement>(null);
  const drag = useRef<Drag | null>(null);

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
      setIsMapBeside(
        section.current !== null &&
          getComputedStyle(section.current).position === 'static',
      );
    };
    measure();
    const observer = new ResizeObserver(measure);
    for (const element of [container.current, head.current]) {
      if (element) observer.observe(element);
    }
    return () => observer.disconnect();
  }, []);

  const restingTop = layout ? sheetTop(snap, layout) : null;

  const begin = (y: number) => {
    if (restingTop === null) return;
    drag.current = {
      startY: y,
      startTop: restingTop,
      lastY: y,
      lastTime: performance.now(),
      velocity: 0,
      moved: false,
    };
  };
  const move = (y: number) => {
    const current = drag.current;
    if (!current) return;
    const now = performance.now();
    const elapsed = Math.max(1, now - current.lastTime);
    current.velocity = (y - current.lastY) / elapsed;
    current.lastY = y;
    current.lastTime = now;
    if (Math.abs(y - current.startY) > TAP_SLOP) current.moved = true;
    if (current.moved)
      setDragTop(Math.max(0, current.startTop + y - current.startY));
  };
  const end = (asTap: boolean) => {
    const current = drag.current;
    drag.current = null;
    setDragTop(null);
    if (!current || !layout) return;
    if (!current.moved) {
      if (asTap) change(nextSnapOnTap(snap));
      return;
    }
    change(
      settleSnap({
        top: current.startTop + current.lastY - current.startY,
        velocity: current.velocity,
        layout,
      }),
    );
  };

  const readSnap = useEffectEvent(() => snap);
  /** 넓은 화면에서 lg 클래스로 시트를 평범한 흐름(static)으로 풀었으면 끌기를 모두 끄고 스크롤에 맡긴다. */
  const isDocked = () =>
    section.current !== null &&
    getComputedStyle(section.current).position === 'static';
  const readDocked = useEffectEvent(isDocked);
  const startContentDrag = useEffectEvent((startY: number) => {
    if (restingTop === null) return false;
    drag.current = {
      startY,
      startTop: restingTop,
      lastY: startY,
      lastTime: performance.now(),
      velocity: 0,
      moved: true,
    };
    return true;
  });
  const moveContentDrag = useEffectEvent((y: number) => move(y));
  const endContentDrag = useEffectEvent(() => end(false));

  /** 내용 영역의 끌기는 터치에서만 가로챈다. 스크롤과 겨루려면 기본 동작을 막아야 해서 수동 리스너(passive: false)를 단다. */
  useEffect(() => {
    const element = scroller.current;
    if (!element) return;
    let startY = 0;
    let sheetOwns = false;
    const onStart = (event: TouchEvent) => {
      startY = event.touches[0]?.clientY ?? 0;
      sheetOwns = false;
    };
    const onMove = (event: TouchEvent) => {
      const y = event.touches[0]?.clientY ?? 0;
      if (!sheetOwns) {
        const deltaY = y - startY;
        if (Math.abs(deltaY) < TAP_SLOP) return;
        if (
          !shouldDragSheet({
            scrollTop: element.scrollTop,
            deltaY,
            snap: readSnap(),
            docked: readDocked(),
          })
        )
          return;
        /** 내용을 스크롤하다 넘겨받았으면 손가락이 지금 있는 곳에서 시작해 시트가 튀지 않게 한다. */
        sheetOwns = startContentDrag(y);
        if (!sheetOwns) return;
      }
      event.preventDefault();
      moveContentDrag(y);
    };
    const onEnd = () => {
      if (sheetOwns) endContentDrag();
      sheetOwns = false;
    };
    element.addEventListener('touchstart', onStart, { passive: true });
    element.addEventListener('touchmove', onMove, { passive: false });
    element.addEventListener('touchend', onEnd);
    element.addEventListener('touchcancel', onEnd);
    return () => {
      element.removeEventListener('touchstart', onStart);
      element.removeEventListener('touchmove', onMove);
      element.removeEventListener('touchend', onEnd);
      element.removeEventListener('touchcancel', onEnd);
    };
  }, []);

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0 || isDocked()) return;
    const target = event.target as HTMLElement;
    /** 머리 안 컴포넌트가 포털로 띄운 목록(셀렉트 옵션)의 누름도 React로는 여기까지 올라온다. 머리 밖이면 끌기가 아니다. */
    if (!event.currentTarget.contains(target)) return;
    /** 머리 안의 버튼·링크·입력은 누르기 그대로 두고, 그 밖(빈 곳·손잡이)에서만 끈다. */
    const isHandle = target.closest('[data-sheet-handle]') !== null;
    if (
      !isHandle &&
      target.closest('a, button, input, select, textarea, label')
    )
      return;
    begin(event.clientY);
    event.currentTarget.setPointerCapture(event.pointerId);
  }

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
      /** hidden이 아니라 clip: `#reviews` 같은 주소로 들어와 브라우저가 스크롤해도 이 상자가 밀려 시트가 위로 잘리지 않는다. */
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
              /** 포인터로 누르면 위의 onPointerUp이 처리한다. 키보드(Enter·Space)만 여기서. */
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
      {/** 키보드·스크린 리더가 본문을 먼저 지나도록 지도는 시트 뒤에 둔다(겹침은 z-index로). */}
      {/** 다 펼친 시트는 지도를 전부 가린다. 보이지 않는 지도 버튼(확대·축소 등)에 키보드 포커스가 가지 않게 그동안 지도를 끈다. */}
      <div
        inert={snap === 'full' && !isMapBeside && dragTop === null}
        className={cn('absolute inset-0', classNames?.map)}
      >
        {map}
      </div>
    </div>
  );
}
