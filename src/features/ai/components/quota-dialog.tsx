'use client';

import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import { ResponsiveDialog } from '@/components/ui/responsive-dialog';
import { AI_DAILY_LIMIT } from '@/features/ai/usage-limits';
import { CenteredDialogContent } from '@/features/auth/components/centered-dialog-content';
import { openLoginDialog } from '@/features/auth/login-dialog-store';

/** 하루 한도를 다 썼다는 것만 알린다. 분류·검색으로 가는 길은 본문의 DailyLimitNotice에 있어 여기서 되풀이하지 않는다. */
export function QuotaDialog({
  open,
  onOpenChange,
  isMember,
  onCloseAutoFocus,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isMember: boolean;
  /** 열게 한 입력창이 막혀 있어 닫힐 때 포커스를 돌려줄 곳을 화면이 정한다. */
  onCloseAutoFocus?: (event: Event) => void;
}) {
  const t = useTranslations('ai.quota');
  const tActions = useTranslations('common.actions');
  return (
    <ResponsiveDialog open={open} onOpenChange={onOpenChange}>
      <CenteredDialogContent
        title={t('title')}
        onCloseAutoFocus={onCloseAutoFocus}
      >
        <div className="flex flex-col gap-5">
          <p className="text-body text-text-secondary">
            {isMember
              ? t('member')
              : t('anonymous', { count: AI_DAILY_LIMIT.member })}
          </p>
          <div className="flex flex-col gap-1">
            {!isMember && (
              <Button
                variant="tint"
                size="md"
                className="w-full"
                onClick={() => {
                  onOpenChange(false);
                  openLoginDialog({ reason: 'ai' });
                }}
              >
                {t('login')}
              </Button>
            )}
            <Button
              variant={isMember ? 'tint' : 'ghost'}
              size="md"
              className="w-full"
              onClick={() => onOpenChange(false)}
            >
              {isMember ? tActions('confirm') : tActions('close')}
            </Button>
          </div>
        </div>
      </CenteredDialogContent>
    </ResponsiveDialog>
  );
}
