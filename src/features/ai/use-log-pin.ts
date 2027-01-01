'use client';

import { type RefObject, useLayoutEffect } from 'react';

import type { Conversation } from './conversation';

/** 새 답의 첫 줄이 보이게 맞추고, 결과 카드가 늦게 채워져 높이가 바뀌는 1.5초 동안은 다시 맞춘다. */
export function useLogPin(
  logRef: RefObject<HTMLDivElement | null>,
  {
    messageCount,
    status,
    isRestored,
    isOverDaily,
  }: {
    messageCount: number;
    status: Conversation['status'];
    isRestored: boolean;
    isOverDaily: boolean;
  },
) {
  useLayoutEffect(() => {
    const log = logRef.current;
    const content = log?.firstElementChild;
    if (!log || !content) return;
    function pin(log: HTMLElement) {
      const items = log.querySelectorAll<HTMLElement>('[data-chat-item]');
      const last = items[items.length - 1];
      const bottom = log.scrollHeight - log.clientHeight;
      const target = last ? Math.min(last.offsetTop - 12, bottom) : bottom;
      log.scrollTo({ top: Math.max(target, 0) });
    }
    pin(log);
    const until = Date.now() + 1500;
    const observer = new ResizeObserver(() => {
      if (Date.now() < until) pin(log);
      else observer.disconnect();
    });
    observer.observe(content);
    const stop = () => observer.disconnect();
    log.addEventListener('wheel', stop, { once: true });
    log.addEventListener('touchmove', stop, { once: true });
    return () => {
      stop();
      log.removeEventListener('wheel', stop);
      log.removeEventListener('touchmove', stop);
    };
  }, [logRef, messageCount, status, isRestored, isOverDaily]);
}
