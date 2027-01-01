'use client';

import { type RefObject, useEffect } from 'react';

/** 포커스한 입력칸이 붙어 있는 저장 바 아래로 숨지 않게 바 높이만큼 scroll-padding-bottom을 둔다. */
export function useStickyBarPadding(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const bar = ref.current;
    if (!bar) return;
    const root = document.documentElement;
    const update = () => {
      if (getComputedStyle(bar).position !== 'sticky') {
        root.style.removeProperty('scroll-padding-bottom');
        return;
      }
      root.style.setProperty(
        'scroll-padding-bottom',
        `calc(${Math.ceil(bar.offsetHeight)}px + 0.5rem)`,
      );
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(bar);
    window.addEventListener('resize', update);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', update);
      root.style.removeProperty('scroll-padding-bottom');
    };
  }, [ref]);
}
