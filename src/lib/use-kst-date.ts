'use client';

import { useSyncExternalStore } from 'react';

import { kstDate } from './kst-date';

function subscribe(listener: () => void) {
  const timer = setInterval(listener, 60_000);
  document.addEventListener('visibilitychange', listener);
  return () => {
    clearInterval(timer);
    document.removeEventListener('visibilitychange', listener);
  };
}

/** 화면을 열어 둔 채 자정이 지나도 바뀌는 한국 날짜. 서버 렌더에서는 빈 문자열이다. */
export function useKstDate() {
  return useSyncExternalStore(
    subscribe,
    () => kstDate(),
    () => '',
  );
}
