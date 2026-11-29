'use client';

import { useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';

import { sessionQueries } from '@/features/auth/queries';
import { favoriteQueries } from '@/features/favorites/queries';

import { prefetchTargets } from './prefetch-targets';

const INTENT_EVENTS = ['pointerover', 'focusin', 'touchstart'] as const;

/** 내 정보·관심 링크에 손이 가면(가리킴·포커스·터치) 세션과 관심 목록을 미리 읽어, 화면에 들어간 뒤 기다리는 시간을 줄인다. */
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
