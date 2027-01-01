'use client';

import { CircleAlert, LockKeyhole } from 'lucide-react';
import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';

import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { Skeleton } from '@/components/ui/skeleton';
import type { LoginReason } from '@/features/auth/login-dialog-store';
import type { CurrentUser } from '@/features/auth/queries';
import { useSession } from '@/features/auth/use-session';

import { GoogleLoginButton } from './google-login-button';

export function LoginRequired({
  reason = 'general',
  fallback,
  children,
}: {
  reason?: LoginReason;
  /** 세션 확인 중에 보일 자리다. */
  fallback?: ReactNode;
  children: ReactNode | ((user: CurrentUser) => ReactNode);
}) {
  const t = useTranslations('auth');
  const tCommon = useTranslations('common');
  const { status, user, refetch } = useSession();

  if (status === 'pending') {
    return (
      fallback ?? (
        <div role="status">
          <Skeleton className="h-40 w-full rounded-xl" />
          <span className="sr-only">{t('account.checking')}</span>
        </div>
      )
    );
  }

  if (status === 'error') {
    return (
      <EmptyState
        icon={<CircleAlert />}
        title={t('required.errorTitle')}
        description={t('required.errorDescription')}
        action={
          <Button variant="tint" size="md" onClick={refetch}>
            {tCommon('actions.retry')}
          </Button>
        }
      />
    );
  }

  if (!user) {
    return (
      <EmptyState
        icon={<LockKeyhole />}
        title={t('loginDialog.title')}
        description={t(`loginDialog.reason.${reason}`)}
        action={<GoogleLoginButton size="md" />}
      />
    );
  }

  return typeof children === 'function' ? children(user) : children;
}
