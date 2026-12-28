'use client';

import { usePathname, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';

import { appLinkTarget } from '@/lib/navigation/app-link';
import { NAVIGATE_EVENT } from '@/lib/navigation/start-navigation';

/** 응답이 끝내 오지 않거나 이동이 취소돼 주소가 바뀌지 않아도 막대가 남지 않게 한다. */
const GIVE_UP_MS = 10_000;

/**
 * 링크를 누르거나 `startNavigation()`을 부른 뒤 다음 화면이 그려질 때까지 화면 맨 위에 얇은 막대를 보여 준다. 항목·병원 화면은
 * 서버에서 가격을 읽은 뒤 그리므로(진짜 404를 지키려고 loading.tsx를 두지 않는다) 그동안 누른 것이 먹혔는지 알려 준다.
 */
export function NavigationProgress() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [pendingFrom, setPendingFrom] = useState<string | null>(null);
  const current = `${pathname}?${searchParams.toString()}`;

  useEffect(() => {
    /** 오프라인 안내나 나가기 확인이 막은 이동은 시작되지 않는다. */
    function onClick(event: MouseEvent) {
      if (!event.defaultPrevented && appLinkTarget(event)) {
        setPendingFrom(current);
      }
    }
    /** window에 건 리스너는 캡처 여부와 상관없이 건 순서대로 불린다. 연결 안내가 막았는지는 모두 불린 뒤에 본다. */
    function onNavigate(event: Event) {
      queueMicrotask(() => {
        if (!event.defaultPrevented) setPendingFrom(current);
      });
    }
    /** Link가 자기 처리에서 기본 동작을 막기 전에 보려고 캡처 단계에서 듣는다. */
    document.addEventListener('click', onClick, true);
    window.addEventListener(NAVIGATE_EVENT, onNavigate);
    return () => {
      document.removeEventListener('click', onClick, true);
      window.removeEventListener(NAVIGATE_EVENT, onNavigate);
    };
  }, [current]);

  useEffect(() => {
    if (pendingFrom === null) return;
    const timer = window.setTimeout(() => setPendingFrom(null), GIVE_UP_MS);
    return () => window.clearTimeout(timer);
  }, [pendingFrom]);

  /** 화면이 바뀌면 끝난 것이다. 뒤로 가기처럼 다른 경로로 바뀌어도 같다. */
  const isPending = pendingFrom !== null && pendingFrom === current;
  if (!isPending) return null;
  return (
    <div
      aria-hidden="true"
      className="fixed inset-x-0 top-0 z-(--z-toast) h-0.5 overflow-hidden bg-primary-tint"
    >
      <div className="h-full w-1/3 animate-[nav-progress_1.2s_ease-in-out_infinite] bg-primary" />
    </div>
  );
}
