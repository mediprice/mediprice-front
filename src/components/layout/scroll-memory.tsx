'use client';

import { usePathname, useSearchParams } from 'next/navigation';
import { useEffect, useLayoutEffect, useRef } from 'react';

/** 기록 칸에 남긴 이 표시에 다시 닿으면 뒤로·앞으로 가기로 온 것이다. */
const SEEN = 'mpSeen';

/** 새로 고치면 브라우저가 스크롤을 되돌리므로 화면(주소)별 위치는 메모리에만 둔다. */
const positions = new Map<string, number>();

const RESTORE_WAIT_MS = 1000;

/** 쿼리만 다른 경로에서 뒤로 가면 브라우저가 이전 화면이 그려지기 전에 스크롤을 되돌려 잘리므로 다시 맞춘다. */
export function ScrollMemory() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const key = `${pathname}?${searchParams.toString()}`;
  const current = useRef(key);

  useLayoutEffect(() => {
    current.current = key;
    const state: Record<string, unknown> = window.history.state ?? {};
    if (SEEN in state) {
      const top = positions.get(key);
      if (top === undefined) return;
      /** 주소가 먼저 바뀌고 화면은 조금 뒤에 그려지므로 그 높이가 될 때까지만 기다린다. */
      const deadline = performance.now() + RESTORE_WAIT_MS;
      let frame = 0;
      const restore = () => {
        const reachable =
          document.documentElement.scrollHeight - window.innerHeight;
        if (reachable >= top || performance.now() > deadline) {
          window.scrollTo({ top, behavior: 'instant' });
          return;
        }
        frame = requestAnimationFrame(restore);
      };
      restore();
      return () => cancelAnimationFrame(frame);
    }
    /** Next가 쓴 state를 그대로 실어야 라우터가 이 칸을 계속 자기 것으로 안다. */
    window.history.replaceState({ ...state, [SEEN]: true }, '');
  }, [key]);

  useEffect(() => {
    const remember = () => positions.set(current.current, window.scrollY);
    window.addEventListener('scroll', remember, { passive: true });
    return () => window.removeEventListener('scroll', remember);
  }, []);

  return null;
}
