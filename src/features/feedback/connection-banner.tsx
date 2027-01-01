'use client';

import { onlineManager } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { useEffect, useSyncExternalStore } from 'react';

import { appLinkTarget } from '@/lib/navigation/app-link';
import { NAVIGATE_EVENT } from '@/lib/navigation/start-navigation';

import { showToast } from './toast-store';

const RESTORED_MS = 2000;

const subscribe = (onChange: () => void) => onlineManager.subscribe(onChange);

export function useIsOnline() {
  return useSyncExternalStore(
    subscribe,
    () => onlineManager.isOnline(),
    () => true,
  );
}

/** 끊긴 채 앱 안에서 이동하면 브라우저 오류 화면으로 나가지 않게 막고 알린다(끊김 알약은 Toaster가 그린다). */
export function ConnectionBanner() {
  const t = useTranslations('common.connection');
  const isOnline = useIsOnline();

  useEffect(() => {
    if (isOnline) return;
    function block(event: Event) {
      if (event.defaultPrevented) return;
      if (event instanceof MouseEvent && !appLinkTarget(event)) return;
      event.preventDefault();
      /** 끊김 알약이 이미 같은 말을 하므로, 알약이 숨는 시트·대화상자 안에서만 따로 알린다. */
      if (document.querySelector('[role=dialog]')) showToast(t('navBlocked'));
    }
    /** 진행 막대·나가기 확인(document)보다 먼저 막으려고 window의 캡처 단계에서 듣는다. */
    window.addEventListener('click', block, true);
    window.addEventListener(NAVIGATE_EVENT, block, true);
    return () => {
      window.removeEventListener('click', block, true);
      window.removeEventListener(NAVIGATE_EVENT, block, true);
      if (onlineManager.isOnline()) {
        showToast(t('restored'), undefined, RESTORED_MS);
      }
    };
  }, [isOnline, t]);

  return null;
}
