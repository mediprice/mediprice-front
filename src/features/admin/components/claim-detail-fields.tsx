'use client';

import { ExternalLink } from 'lucide-react';
import Link from 'next/link';
import { useFormatter, useTranslations } from 'next-intl';
import { useId } from 'react';

import type { AdminClaim } from '@/features/admin/claim-api';
import { claimantRoleKey, claimReasonKey } from '@/features/admin/claim-labels';
import { reviewStatusKey } from '@/features/admin/report-labels';
import { RatingStars } from '@/features/reviews/components/rating-stars';

import { ClaimOutcomeChip } from './claim-outcome-chip';
import { DetailField } from './detail-field';

/** 신청인 이름·이메일(개인정보)은 검토 다이얼로그의 이 자리에서만 보인다. */
export function ClaimDetailFields({ claim }: { claim: AdminClaim }) {
  const t = useTranslations('admin.claims');
  const format = useFormatter();
  const id = useId();
  const { review } = claim;
  const dateTime = (value: string) =>
    format.dateTime(new Date(value), 'dateTime');

  return (
    <>
      <section aria-labelledby={`${id}-claim`}>
        <h3 id={`${id}-claim`} className="mb-2 text-subheading">
          {t('detail.claim')}
        </h3>
        <dl className="flex flex-col gap-2">
          <DetailField label={t('detail.reason')}>
            {t(`reason.${claimReasonKey(claim.reason)}`)}
          </DetailField>
          <DetailField label={t('detail.description')}>
            <span className="whitespace-pre-line">{claim.description}</span>
          </DetailField>
          <DetailField label={t('detail.receivedAt')}>
            {dateTime(claim.createdAt)}
          </DetailField>
          <DetailField label={t('detail.deadline')}>
            {dateTime(claim.temporaryUntil)}
          </DetailField>
          <DetailField label={t('detail.status')}>
            <ClaimOutcomeChip claim={claim} />
          </DetailField>
        </dl>
      </section>

      <section aria-labelledby={`${id}-claimant`}>
        <h3 id={`${id}-claimant`} className="mb-1 text-subheading">
          {t('detail.claimant')}
        </h3>
        <p className="mb-2 text-body-sm text-text-secondary">
          {t('detail.claimantHint')}
        </p>
        <dl className="flex flex-col gap-2">
          <DetailField label={t('detail.name')}>
            {claim.claimantName}
          </DetailField>
          <DetailField label={t('detail.email')}>
            <a
              href={`mailto:${claim.claimantEmail}`}
              className="text-primary-text underline underline-offset-4 hover:decoration-2"
            >
              {claim.claimantEmail}
            </a>
          </DetailField>
          <DetailField label={t('detail.role')}>
            {t(`role.${claimantRoleKey(claim.claimantRole)}`)}
          </DetailField>
          <DetailField label={t('detail.member')}>
            {claim.claimantUserId === null
              ? t('detail.guest')
              : t('detail.memberId', { id: claim.claimantUserId })}
          </DetailField>
          <DetailField label={t('detail.noticeVersion')}>
            {claim.privacyNoticeVersion}
          </DetailField>
        </dl>
      </section>

      <section aria-labelledby={`${id}-review`}>
        <h3 id={`${id}-review`} className="mb-2 text-subheading">
          {t('detail.review')}
        </h3>
        {review ? (
          <div className="flex flex-col gap-3">
            <dl className="flex flex-col gap-2">
              <DetailField label={t('detail.reviewId')}>
                {t('detail.reviewNumber', { id: review.id })}
              </DetailField>
              <DetailField label={t('detail.author')}>
                {review.authorId === null
                  ? t('detail.authorWithdrawn')
                  : t('detail.memberId', { id: review.authorId })}
              </DetailField>
              <DetailField label={t('detail.writtenAt')}>
                {dateTime(review.createdAt)}
              </DetailField>
              <DetailField label={t('detail.reviewStatus')}>
                {t(`reviewStatus.${reviewStatusKey(review.status)}`)}
              </DetailField>
            </dl>
            <div className="flex flex-col gap-2 rounded-xl bg-surface p-3">
              <RatingStars
                rating={review.rating}
                label={t('rating', { rating: review.rating })}
              />
              <p className="text-body wrap-anywhere whitespace-pre-line">
                {review.content}
              </p>
            </div>
            <Link
              href={`/hospitals/${encodeURIComponent(review.ykiho)}`}
              target="_blank"
              rel="noopener"
              className="inline-flex min-h-11 w-fit items-center gap-1 rounded-md text-label text-primary-text hover:underline"
            >
              {t('detail.hospital')}
              <ExternalLink aria-hidden="true" className="size-4" />
              <span className="sr-only">{t('detail.hospitalHint')}</span>
            </Link>
          </div>
        ) : (
          <p className="text-body-sm text-text-secondary">
            {t('reviewDeleted')}
          </p>
        )}
      </section>

      <section aria-labelledby={`${id}-objection`}>
        <h3 id={`${id}-objection`} className="mb-2 text-subheading">
          {t('detail.objection')}
        </h3>
        {claim.objection === null ? (
          <p className="text-body-sm text-text-secondary">
            {t('detail.objectionNone')}
          </p>
        ) : (
          <dl className="flex flex-col gap-2">
            <DetailField label={t('detail.objection')}>
              <span className="whitespace-pre-line">{claim.objection}</span>
            </DetailField>
            {claim.objectedAt && (
              <DetailField label={t('detail.objectedAt')}>
                {dateTime(claim.objectedAt)}
              </DetailField>
            )}
          </dl>
        )}
      </section>
    </>
  );
}
