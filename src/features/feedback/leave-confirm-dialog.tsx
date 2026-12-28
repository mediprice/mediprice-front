'use client';

import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import { ResponsiveDialog } from '@/components/ui/responsive-dialog';
import { CenteredDialogContent } from '@/features/auth/components/centered-dialog-content';

/** 쓰던 내용을 두고 나가려 할 때의 확인. `useLeaveGuard`와 함께 쓴다. */
export function LeaveConfirmDialog({
  open,
  onLeave,
  onStay,
}: {
  open: boolean;
  onLeave: () => void;
  onStay: () => void;
}) {
  const t = useTranslations('reviews.leave');
  return (
    <ResponsiveDialog
      open={open}
      onOpenChange={(next) => {
        if (!next) onStay();
      }}
    >
      <CenteredDialogContent title={t('title')}>
        <div className="flex flex-col gap-4">
          <p className="text-body-sm text-text-secondary">{t('description')}</p>
          <div className="flex flex-wrap gap-2 *:flex-[1_1_8rem]">
            <Button variant="tint" size="md" onClick={onLeave}>
              {t('leave')}
            </Button>
            <Button size="md" onClick={onStay} autoFocus>
              {t('stay')}
            </Button>
          </div>
        </div>
      </CenteredDialogContent>
    </ResponsiveDialog>
  );
}
