'use client';

import { useQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { useId } from 'react';

import { Button } from '@/components/ui/button';
import {
  ResponsiveDialog,
  ResponsiveDialogContent,
} from '@/components/ui/responsive-dialog';
import type { AdminClaim, ClaimAction } from '@/features/admin/claim-api';
import { isClaimActive } from '@/features/admin/claim-labels';
import { adminClaimQueries } from '@/features/admin/claim-queries';

import { ClaimDetailFields } from './claim-detail-fields';
import { ClaimNotifySection } from './claim-notify-section';
import { ClaimResolutionSection } from './claim-resolution-section';
import { ClaimResolveForm } from './claim-resolve-form';

export function ClaimDetailDialog({
  claim,
  open,
  onOpenChange,
  onResolved,
  onCloseAutoFocus,
}: {
  claim: AdminClaim | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onResolved: (claim: AdminClaim, action: ClaimAction) => void;
  onCloseAutoFocus?: (event: Event) => void;
}) {
  return (
    <ResponsiveDialog open={open} onOpenChange={onOpenChange}>
      {claim && (
        <ClaimDetailContent
          key={claim.id}
          initial={claim}
          isOpen={open}
          onResolved={onResolved}
          onCloseAutoFocus={onCloseAutoFocus}
        />
      )}
    </ResponsiveDialog>
  );
}

/** 목록에서 받은 신고를 먼저 보이고, 열려 있는 동안 최신 내용(재게시 요청·알림 기록)을 다시 받는다. */
function ClaimDetailContent({
  initial,
  isOpen,
  onResolved,
  onCloseAutoFocus,
}: {
  initial: AdminClaim;
  isOpen: boolean;
  onResolved: (claim: AdminClaim, action: ClaimAction) => void;
  onCloseAutoFocus?: (event: Event) => void;
}) {
  const t = useTranslations('admin.claims');
  const formId = useId();
  const detail = useQuery({
    ...adminClaimQueries.detail(initial),
    enabled: isOpen,
  });
  const claim = detail.data ?? initial;
  const isActive = isClaimActive(claim);

  return (
    <ResponsiveDialogContent
      title={t('detail.title', { id: claim.id })}
      onCloseAutoFocus={onCloseAutoFocus}
      className="md:max-w-2xl"
      footer={
        isActive && (
          <Button
            type="submit"
            form={formId}
            variant="primary"
            size="md"
            className="w-full md:ml-auto md:w-auto"
          >
            {t('resolve.submit')}
          </Button>
        )
      }
    >
      <div className="flex flex-col gap-6">
        {detail.isError && (
          <p role="alert" className="text-body-sm text-danger">
            {t('detail.stale')}
          </p>
        )}
        <ClaimDetailFields claim={claim} />

        {isActive ? (
          <section aria-labelledby={`${formId}-resolve`}>
            <h3 id={`${formId}-resolve`} className="mb-3 text-subheading">
              {t('resolve.title')}
            </h3>
            <ClaimResolveForm
              claim={claim}
              formId={formId}
              onResolved={onResolved}
            />
          </section>
        ) : (
          <>
            <ClaimResolutionSection claim={claim} />
            <ClaimNotifySection claim={claim} />
          </>
        )}
      </div>
    </ResponsiveDialogContent>
  );
}
