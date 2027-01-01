'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { useCallback, useSyncExternalStore } from 'react';

import { showToast } from '@/features/feedback/toast-store';

import { type LoginReason, openLoginDialog } from './login-dialog-store';
import { type CurrentUser, sessionKeys, sessionQueries } from './queries';

export type SessionStatus = 'pending' | 'authenticated' | 'anonymous' | 'error';

export type Session = {
  status: SessionStatus;
  user: CurrentUser | null;
  refetch: () => void;
};

const noSubscribe = () => () => {};

/** 늦게 hydration되는 화면이 서버 HTML과 어긋나지 않게, 서버 렌더와 hydration 중에는 항상 pending이다. */
export function useSession(): Session {
  const { data, isPending, isError, refetch } = useQuery(
    sessionQueries.current(),
  );
  const isHydrated = useSyncExternalStore(
    noSubscribe,
    () => true,
    () => false,
  );
  const status: SessionStatus =
    !isHydrated || isPending
      ? 'pending'
      : data
        ? 'authenticated'
        : isError
          ? 'error'
          : 'anonymous';
  return {
    status,
    user: isHydrated ? (data ?? null) : null,
    refetch: () => void refetch(),
  };
}

/** 세션 확인에 실패했으면 이미 로그인한 회원일 수 있어 로그인을 권하지 않고 다시 확인한다. */
export function runWithLogin(
  status: SessionStatus,
  handlers: Record<'action' | 'login' | 'recheck', () => void>,
) {
  if (status === 'authenticated') handlers.action();
  else if (status === 'anonymous') handlers.login();
  else if (status === 'error') handlers.recheck();
}

export function useLoginGuard() {
  const { status } = useSession();
  const queryClient = useQueryClient();
  const t = useTranslations('errors');
  return useCallback(
    <A extends unknown[]>(reason: LoginReason, action: (...args: A) => void) =>
      (...args: A) => {
        runWithLogin(status, {
          action: () => action(...args),
          login: () => openLoginDialog({ reason }),
          recheck: () => {
            showToast(t('serverUnavailable'));
            void queryClient.invalidateQueries({
              queryKey: sessionKeys.current(),
            });
          },
        });
      },
    [status, queryClient, t],
  );
}

export function displayName(user: CurrentUser) {
  return user.name?.trim() || user.email.split('@')[0] || user.email;
}
