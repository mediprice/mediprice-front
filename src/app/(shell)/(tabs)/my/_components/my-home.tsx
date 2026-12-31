'use client';

import { useMutation } from '@tanstack/react-query';
import { CircleAlert, CircleHelp, LogOut, UserRound } from 'lucide-react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { PageTitle } from '@/components/ui/page-title';
import { Skeleton } from '@/components/ui/skeleton';
import { GoogleLoginButton } from '@/features/auth/components/google-login-button';
import { MyMenuList } from '@/features/auth/components/my-menu-list';
import { MyPageHeader } from '@/features/auth/components/my-page-header';
import { MySubPageBody } from '@/features/auth/components/my-sub-page-header';
import { UserAvatar } from '@/features/auth/components/user-avatar';
import { signOut } from '@/features/auth/session';
import { displayName, useSession } from '@/features/auth/use-session';
import { showToast } from '@/features/feedback/toast-store';

export function MyHome() {
  const t = useTranslations('mypage.home');
  const tNav = useTranslations('nav');
  const tAuth = useTranslations('auth');
  const tCommon = useTranslations('common');
  const { status, user, refetch } = useSession();
  /** 로그아웃해도 이 화면에 머물러 로그인 안내로 바뀐다. */
  const logout = useMutation({
    mutationFn: () => signOut(),
    onSuccess: () => showToast(t('loggedOut')),
  });

  if (status === 'pending') {
    return (
      <>
        {/** 로그인 여부를 아직 모르므로 두 모양 모두에 맞는 제목 한 줄과 카드 하나로 자리를 잡는다(대부분은 로그인 안내 카드가 된다). */}
        <MyPageHeader column="md">
          <div role="status">
            <Skeleton className="h-8 w-28 lg:h-10.5" />
            <span className="sr-only">{tCommon('status.loading')}</span>
          </div>
        </MyPageHeader>
        <MySubPageBody isHub>
          <Skeleton className="h-64 w-full rounded-xl" />
        </MySubPageBody>
      </>
    );
  }

  if (!user) {
    return (
      <>
        <MyPageHeader column="md">
          <PageTitle>{tNav('my')}</PageTitle>
        </MyPageHeader>
        <MySubPageBody isHub>
          {status === 'error' ? (
            <EmptyState
              icon={<CircleAlert />}
              title={t('errorTitle')}
              description={tAuth('required.errorDescription')}
              action={
                <Button variant="tint" size="md" onClick={refetch}>
                  {tCommon('actions.retry')}
                </Button>
              }
            />
          ) : (
            <EmptyState
              icon={<UserRound />}
              title={t('signedOutTitle')}
              description={t('signedOutDescription')}
              action={<GoogleLoginButton size="md" />}
            />
          )}
        </MySubPageBody>
      </>
    );
  }

  const name = displayName(user);
  return (
    <>
      <MyPageHeader column="md">
        <div className="flex items-center gap-4">
          <UserAvatar name={name} />
          <div className="flex min-w-0 flex-col gap-1">
            <PageTitle className="break-all">
              {t('greeting', { name })}
            </PageTitle>
            <p className="text-body-sm text-text-secondary">{t('provider')}</p>
          </div>
        </div>
      </MyPageHeader>
      {/** 내 정보 홈은 설명이 붙은 이 목록이 곧 메뉴다. 같은 다섯 곳을 옆 메뉴로 또 보이지 않는다(옆 메뉴는 하위 화면에서만). */}
      <MySubPageBody isHub>
        <MyMenuList />
        <Link
          href="/?tour=1"
          className="mt-4 inline-flex min-h-11 items-center gap-1 text-label text-primary-text hover:underline"
        >
          <CircleHelp aria-hidden="true" className="size-4" />
          {t('tourAgain')}
        </Link>
        <div className="mt-4 border-t border-hairline pt-6 lg:mt-8 lg:border-t-0 lg:pt-0">
          <Button
            variant="neutral"
            size="md"
            isLoading={logout.isPending}
            onClick={() => logout.mutate()}
            className="w-full md:w-fit"
          >
            <LogOut aria-hidden="true" />
            {t('logout')}
          </Button>
        </div>
      </MySubPageBody>
    </>
  );
}
