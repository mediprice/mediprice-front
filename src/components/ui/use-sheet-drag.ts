'use client';

import {
  type PointerEvent,
  type RefObject,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from 'react';

import {
  nextSnapOnTap,
  settleSnap,
  type SheetLayout,
  type SheetSnap,
  shouldDragSheet,
} from './sheet-snap';

/** 이만큼 움직이기 전에는 누르기로 본다(px). */
const TAP_SLOP = 6;

type Drag = {
  startY: number;
  startTop: number;
  lastY: number;
  lastTime: number;
  velocity: number;
  moved: boolean;
};

/** 머리는 포인터 이벤트로, 내용은 스크롤과 겨루는 터치 이벤트로 끌고, 끄는 동안의 시트 위치(dragTop)를 준다. */
export function useSheetDrag({
  snap,
  layout,
  restingTop,
  scroller,
  isDocked,
  change,
}: {
  snap: SheetSnap;
  layout: SheetLayout | null;
  restingTop: number | null;
  scroller: RefObject<HTMLDivElement | null>;
  isDocked: () => boolean;
  change: (next: SheetSnap) => void;
}) {
  const [dragTop, setDragTop] = useState<number | null>(null);
  const drag = useRef<Drag | null>(null);

  const begin = (y: number, moved = false) => {
    if (restingTop === null) return false;
    drag.current = {
      startY: y,
      startTop: restingTop,
      lastY: y,
      lastTime: performance.now(),
      velocity: 0,
      moved,
    };
    return true;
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
  const readDocked = useEffectEvent(isDocked);
  const startContentDrag = useEffectEvent((startY: number) =>
    begin(startY, true),
  );
  const moveContentDrag = useEffectEvent((y: number) => move(y));
  const endContentDrag = useEffectEvent(() => end(false));

  /** 스크롤과 겨루려면 기본 동작을 막아야 해서 내용 영역 끌기는 수동 리스너(passive: false)로 가로챈다. */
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
  }, [scroller]);

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0 || isDocked()) return;
    const { target } = event;
    /** 머리 안 컴포넌트가 포털로 띄운 목록(셀렉트 옵션)의 누름도 React로는 여기까지 올라오므로 거른다. */
    if (!(target instanceof Element) || !event.currentTarget.contains(target))
      return;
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

  return { dragTop, handlePointerDown, move, end };
}
