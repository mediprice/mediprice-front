'use client';

import { useFormatter, useTranslations } from 'next-intl';
import { useId } from 'react';

import type { AdminClaim } from '@/features/admin/claim-api';

import { DetailField } from './detail-field';

export function ClaimResolutionSection({ claim }: { claim: AdminClaim }) {
  const t = useTranslations('admin.claims');
  const format = useFormatter();
  const id = useId();
  const dateTime = (value: string) =>
    format.dateTime(new Date(value), 'dateTime');

  return (
    <section aria-labelledby={`${id}-resolution`}>
      <h3 id={`${id}-resolution`} className="mb-2 text-subheading">
        {t('detail.resolution')}
      </h3>
      <dl className="flex flex-col gap-2">
        {claim.action && (
          <DetailField label={t('detail.action')}>
            {t(`resolve.actions.${claim.action}`)}
          </DetailField>
        )}
        {claim.resolutionNote && (
          <DetailField label={t('detail.note')}>
            <span className="whitespace-pre-line">{claim.resolutionNote}</span>
          </DetailField>
        )}
        {claim.resolvedBy !== null && (
          <DetailField label={t('detail.resolvedBy')}>
            {t('detail.memberId', { id: claim.resolvedBy })}
          </DetailField>
        )}
        {claim.resolvedAt && (
          <DetailField label={t('detail.resolvedAt')}>
            {dateTime(claim.resolvedAt)}
          </DetailField>
        )}
      </dl>
    </section>
  );
}
