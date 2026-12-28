'use client';

import { type FormEvent, useState } from 'react';

import { startNavigation } from '@/lib/navigation/start-navigation';

import { searchSubmitHref } from './search-submit';

/** 검색 양식(`next/form`)의 보내기. 빈 검색어는 브라우저 말풍선 대신 자체 안내를 띄우고, 보낼 때는 이동 진행 막대를 켠다. */
export function useSearchSubmit() {
  const [isKeywordMissing, setIsKeywordMissing] = useState(false);
  return {
    isKeywordMissing,
    clearKeywordError: () => setIsKeywordMissing(false),
    onSubmit: (event: FormEvent<HTMLFormElement>) => {
      const form = event.currentTarget;
      const href = searchSubmitHref(new FormData(form));
      setIsKeywordMissing(href === null);
      if (href === null) {
        event.preventDefault();
        const keyword = form.elements.namedItem('q');
        if (keyword instanceof HTMLElement) keyword.focus();
      } else if (!startNavigation(href)) {
        event.preventDefault();
      }
    },
  };
}
