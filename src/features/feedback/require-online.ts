'use client';

import { onlineManager } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';

import { showToast } from './toast-store';

export function requireOnline(message: string) {
  if (onlineManager.isOnline()) return true;
  showToast(message);
  return false;
}

/** 끊긴 동안 react-query는 요청을 멈춰만 둬서 '더 보기'가 반응이 없어 보이므로, 요청 대신 바로 알린다. */
export function useWhenOnline() {
  const t = useTranslations('errors');
  return (run: () => void) => () => {
    if (requireOnline(t('network'))) run();
  };
}
