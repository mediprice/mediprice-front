'use client';

import { onlineManager } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';

import { showToast } from './toast-store';

/** 연결돼 있으면 `true`. 끊겼으면 `message`를 알리고 `false`다. */
export function requireOnline(message: string) {
  if (onlineManager.isOnline()) return true;
  showToast(message);
  return false;
}

/**
 * 연결이 끊긴 동안 react-query는 요청을 멈춰만 둬서 '더 보기'가 눌러도 반응이 없어 보인다. 그때는 요청 대신 바로 알린다.
 *
 * @example
 * const whenOnline = useWhenOnline();
 * <Button onClick={whenOnline(() => void query.fetchNextPage())} />
 */
export function useWhenOnline() {
  const t = useTranslations('errors');
  return (run: () => void) => () => {
    if (requireOnline(t('network'))) run();
  };
}
