'use client';

import { useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';

import { sessionQueries } from '@/features/auth/queries';
import { favoriteQueries } from '@/features/favorites/queries';

import { prefetchTargets } from './prefetch-targets';

const INTENT_EVENTS = ['pointerover', 'focusin', 'touchstart'] as const;

export function IntentPrefetch() {
  const queryClient = useQueryClient();

  useEffect(() => {
    const handle = (event: Event) => {
      const link =
        event.target instanceof Element
          ? event.target.closest<HTMLAnchorElement>('a[href]')
          : null;
      const targets = link
        ? prefetchTargets(link.getAttribute('href') ?? '')
        : [];
      if (targets.length === 0) return;
      void queryClient
        .fetchQuery(sessionQueries.current())
        .then((user) => {
          if (user && targets.includes('favorites')) {
            return queryClient.prefetchQuery(favoriteQueries.list());
          }
        })
        /** 미리 읽기는 실패해도 들어간 화면이 다시 읽으므로 무시한다. */
        .catch(() => {});
    };
    for (const type of INTENT_EVENTS) {
      document.addEventListener(type, handle, { passive: true });
    }
    return () => {
      for (const type of INTENT_EVENTS) {
        document.removeEventListener(type, handle);
      }
    };
  }, [queryClient]);

  return null;
}
