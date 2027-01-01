'use client';

import { CircleCheck, Info } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { DialogConfirmButton } from '@/components/ui/dialog-confirm-button';
import {
  ResponsiveDialog,
  ResponsiveDialogContent,
} from '@/components/ui/responsive-dialog';

import { ObjectionForm, type ObjectionOutcome } from './objection-form';

export function ObjectionDialog({
  reviewId,
  open,
  onOpenChange,
  onCloseAutoFocus,
}: {
  reviewId: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCloseAutoFocus?: (event: Event) => void;
}) {
  const t = useTranslations('claims.objection');
  const [outcome, setOutcome] = useState<ObjectionOutcome | null>(null);
  const [wasOpen, setWasOpen] = useState(open);
  /** 닫히는 애니메이션 동안 결과 화면을 유지하고, 다시 열 때 양식부터 시작한다. */
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) setOutcome(null);
  }

  return (
    <ResponsiveDialog open={open} onOpenChange={onOpenChange}>
      <ResponsiveDialogContent
        title={outcome ? t(`${outcome}Title`) : t('title')}
        onCloseAutoFocus={onCloseAutoFocus}
      >
        {outcome ? (
          <div role="status" className="flex flex-col gap-5">
            <p className="flex items-start gap-2 text-body text-text-secondary">
              {outcome === 'done' ? (
                <CircleCheck
                  aria-hidden="true"
                  className="mt-0.5 size-5 shrink-0 text-positive"
                />
              ) : (
                <Info
                  aria-hidden="true"
                  className="mt-0.5 size-5 shrink-0 text-primary-text"
                />
              )}
              {t(`${outcome}Description`)}
            </p>
            <DialogConfirmButton onClick={() => onOpenChange(false)} />
          </div>
        ) : (
          open && <ObjectionForm reviewId={reviewId} onOutcome={setOutcome} />
        )}
      </ResponsiveDialogContent>
    </ResponsiveDialog>
  );
}
