'use client';

import { useEffect, useRef, useState } from 'react';

import type { SheetSnap } from '@/components/ui/bottom-sheet';

/** 병원 상세를 보고 돌아왔을 때 시트 높이와 목록 스크롤을 되살린다(이 탭에서 화면을 오가는 동안만 기억한다). */
let remembered: { code: string; snap: SheetSnap; scrollTop: number } | null =
  null;

function rememberScroll(event: Event) {
  if (remembered && event.currentTarget instanceof HTMLElement) {
    remembered.scrollTop = event.currentTarget.scrollTop;
  }
}

/** 스크롤은 목록 줄이 그려진 뒤에야(hasRows) 되돌릴 수 있다. */
export function useNearbySheet(code: string, hasRows: boolean) {
  const [snap, setSnap] = useState<SheetSnap>(() =>
    remembered?.code === code ? remembered.snap : 'peek',
  );
  const scroller = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    remembered = {
      code,
      snap,
      scrollTop: remembered?.code === code ? remembered.scrollTop : 0,
    };
  }, [code, snap]);
  useEffect(() => {
    if (hasRows && scroller.current && remembered?.code === code) {
      scroller.current.scrollTop = remembered.scrollTop;
    }
  }, [hasRows, code]);

  const scrollRef = (element: HTMLDivElement | null) => {
    scroller.current = element;
    element?.addEventListener('scroll', rememberScroll, {
      passive: true,
    });
  };

  const scrollToRow = (row: HTMLElement) => {
    const list = scroller.current;
    if (list) {
      list.scrollTop +=
        row.getBoundingClientRect().top - list.getBoundingClientRect().top;
    }
  };

  return { snap, setSnap, scrollRef, scrollToRow };
}
