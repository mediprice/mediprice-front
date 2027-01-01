'use client';

import { useTranslations } from 'next-intl';

import { ResponsiveDialog } from '@/components/ui/responsive-dialog';

import { CenteredDialogContent } from './centered-dialog-content';
import { focusGoogleLogin, GoogleLoginButton } from './google-login-button';

/** Refresh까지 거부돼 로그인이 끝났을 때 띄우고, 로그인하면 지금 화면으로 돌아온다. */
export function SessionExpiredDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const t = useTranslations('auth.expired');
  return (
    <ResponsiveDialog open={open} onOpenChange={onOpenChange}>
      <CenteredDialogContent
        title={t('title')}
        onOpenAutoFocus={focusGoogleLogin}
      >
        <div className="flex flex-col gap-5">
          <p className="text-body text-text-secondary">{t('description')}</p>
          <GoogleLoginButton className="w-full" />
        </div>
      </CenteredDialogContent>
    </ResponsiveDialog>
  );
}
