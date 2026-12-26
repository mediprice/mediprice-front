'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useFormatter, useTranslations } from 'next-intl';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { SectionHeader } from '@/components/ui/section-header';
import { MY_SECTION_BAND } from '@/features/auth/components/my-sub-page-header';
import { isLocationConsentActive } from '@/features/auth/consent-status';
import { consentMutations, consentQueries } from '@/features/auth/queries';
import { showToast } from '@/features/feedback/toast-store';
import { errorMessageKey } from '@/lib/api/error-message';
import { cn } from '@/lib/utils';

/** 위치정보 이용 동의 상태를 보여 주고, 동의했다면 여기서 철회할 수 있게 한다. */
export function LocationConsentSection() {
  const t = useTranslations('mypage.account.location');
  const tErrors = useTranslations('errors');
  const tCommon = useTranslations('common.actions');
  const format = useFormatter();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const { data: status } = useQuery(consentQueries.status());
  const withdraw = useMutation(consentMutations.withdrawLocation(queryClient));

  if (!status) return null;

  const active = isLocationConsentActive(status);
  const agreedAt = status.consents.find(
    ({ type }) => type === 'LOCATION',
  )?.agreedAt;

  return (
    <section
      aria-labelledby="account-location-title"
      className={cn('flex flex-col gap-3', MY_SECTION_BAND)}
    >
      <SectionHeader id="account-location-title" title={t('title')} />
      <div className="flex min-h-11 items-center justify-between gap-4">
        <p className="min-w-0 text-body">
          {active
            ? agreedAt
              ? t('agreed', {
                  date: format.dateTime(new Date(agreedAt), 'date'),
                })
              : t('agreedNoDate')
            : t('notAgreed')}
        </p>
        {active && (
          <Button
            variant="neutral"
            size="md"
            onClick={() => setOpen(true)}
            className="shrink-0"
          >
            {t('withdraw')}
          </Button>
        )}
      </div>
      {!active && (
        <p className="text-body-sm text-text-secondary">{t('notAgreedHint')}</p>
      )}
      <ConfirmDialog
        open={open}
        onOpenChange={(next) => {
          if (!next) withdraw.reset();
          setOpen(next);
        }}
        title={t('confirmTitle')}
        description={t('confirmDescription')}
        cancelLabel={tCommon('cancel')}
        confirmLabel={t('confirmAction')}
        onConfirm={() =>
          withdraw.mutate(undefined, {
            onSuccess: () => {
              setOpen(false);
              showToast(t('done'));
            },
          })
        }
        isPending={withdraw.isPending}
        error={
          withdraw.isError ? tErrors(errorMessageKey(withdraw.error)) : null
        }
      />
    </section>
  );
}
