'use client';

import { useEffect, useRef, useState } from 'react';

import { selectionHistoryAction } from './selection-history';

const PARAM = 'h';

/** 지도 탭에서 고른 병원. 주소의 ?h=와 함께 움직여, 휴대폰 뒤로 가기가 카드를 닫고 공유 주소가 카드를 연다. */
export function useMapSelection(initial: string | null) {
  const [selectedId, setSelectedId] = useState(initial);
  /** 이 화면이 pushState로 쌓은 칸이 지금 기록 맨 위에 있는지. 있을 때만 닫으며 뒤로 간다. */
  const hasPushed = useRef(false);

  useEffect(() => {
    const sync = () => {
      const current = new URLSearchParams(window.location.search).get(PARAM);
      if (current === null) hasPushed.current = false;
      setSelectedId(current);
    };
    window.addEventListener('popstate', sync);
    /**
     * 병원 상세에서 뒤로 돌아오면 라우터가 카드를 열기 전 주소(?h 없음)의 값으로 이 화면을 다시 그린다. 서버 값에는 없는데
     * 주소에 고른 병원이 있으면 이 화면이 쌓은 칸이므로 그 병원을 다시 고른다.
     */
    if (
      initial === null &&
      new URLSearchParams(window.location.search).has(PARAM)
    ) {
      hasPushed.current = true;
      sync();
    }
    return () => window.removeEventListener('popstate', sync);
  }, [initial]);

  function select(next: string | null) {
    const action = selectionHistoryAction({
      from: selectedId,
      to: next,
      hasPushed: hasPushed.current,
    });
    if (action === 'none') return;
    /** 뒤로 가기가 끝나기 전에 또 닫히지 않게(지도 두 번 누르기 등) 상태를 먼저 비운다. */
    setSelectedId(next);
    if (action === 'back') {
      hasPushed.current = false;
      window.history.back();
      return;
    }
    const url = new URL(window.location.href);
    if (next) url.searchParams.set(PARAM, next);
    else url.searchParams.delete(PARAM);
    if (action === 'push') {
      window.history.pushState(window.history.state, '', url);
      hasPushed.current = true;
    } else {
      window.history.replaceState(window.history.state, '', url);
    }
  }

  /** 주소를 새로 바꿀 때(항목 지우기) 고른 병원과 쌓은 기록을 잊는다. */
  function reset() {
    hasPushed.current = false;
    setSelectedId(null);
  }

  return { selectedId, select, reset };
}
