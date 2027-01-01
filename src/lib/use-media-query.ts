'use client';

import { useSyncExternalStore } from 'react';

/** 서버 렌더와 첫 그리기에서는 false(모바일 먼저)이므로, 지도처럼 두 번 그리면 안 되는 것만 이것으로 나눈다. */
export function useMediaQuery(query: string) {
  return useSyncExternalStore(
    (listener) => {
      const media = window.matchMedia(query);
      media.addEventListener('change', listener);
      return () => media.removeEventListener('change', listener);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}
