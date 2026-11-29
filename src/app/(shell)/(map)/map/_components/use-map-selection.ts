'use client';

import { useEffect, useRef, useState } from 'react';

import { selectionHistoryAction } from './selection-history';

const PARAM = 'h';

/** 지도 탭에서 고른 병원. 주소의 ?h=와 함께 움직여, 휴대폰 뒤로 가기가 카드를 닫고 공유 주소가 카드를 연다. */
export function useMapSelection(initial: string | null) {
  const [selectedId, setSelectedId] = useState(initial);
  const enteredWithSelection = useRef(initial !== null);

  useEffect(() => {
    const sync = () =>
      setSelectedId(new URLSearchParams(window.location.search).get(PARAM));
    window.addEventListener('popstate', sync);
    return () => window.removeEventListener('popstate', sync);
  }, []);

  function select(next: string | null) {
    const action = selectionHistoryAction({
      from: selectedId,
      to: next,
      enteredWithSelection: enteredWithSelection.current,
    });
    if (action === 'none') return;
    if (action === 'back') {
      window.history.back();
      return;
    }
    const url = new URL(window.location.href);
    if (next) url.searchParams.set(PARAM, next);
    else url.searchParams.delete(PARAM);
    if (action === 'push') {
      window.history.pushState(window.history.state, '', url);
    } else {
      window.history.replaceState(window.history.state, '', url);
      if (next === null) enteredWithSelection.current = false;
    }
    setSelectedId(next);
  }

  return { selectedId, select };
}
