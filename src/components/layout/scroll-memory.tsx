'use client';

import { usePathname, useSearchParams } from 'next/navigation';
import { useEffect, useLayoutEffect, useRef } from 'react';

/** 기록 칸에 남기는 "이미 본 칸" 표시. 다시 닿으면 뒤로·앞으로 가기로 온 것이다. */
const SEEN = 'mpSeen';

/** 화면(주소)마다 마지막 스크롤 위치. 새로 고치면 사라져도 된다(그때는 브라우저가 되돌린다). */
const positions = new Map<string, number>();

const RESTORE_WAIT_MS = 1000;

/**
 * 쿼리만 다른 같은 경로 사이(분류 → 하위 분류)에서 뒤로 가면 브라우저가 이전 화면이 그려지기 전에 스크롤을 되돌려, 지금 화면의
 * 짧은 높이에 잘린다. 화면별 위치를 기억해 두었다가 뒤로·앞으로 가기로 온 화면이 그려진 직후 다시 맞춘다.
 */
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
      /** 주소가 먼저 바뀌고 화면은 조금 뒤에 그려진다. 그 높이가 될 때까지만 잠깐 기다린다. */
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
