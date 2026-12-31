'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ExternalLink } from 'lucide-react';
import Link from 'next/link';
import { useFormatter, useTranslations } from 'next-intl';
import { useState } from 'react';

import {
  Breadcrumb,
  BreadcrumbCurrent,
  BreadcrumbLink,
} from '@/components/layout/breadcrumb';
import {
  COLUMN_WIDTH,
  PageContainer,
} from '@/components/layout/page-container';
import { SubTopBar } from '@/components/layout/sub-top-bar';
import { PageTitle } from '@/components/ui/page-title';
import { Skeleton } from '@/components/ui/skeleton';
import { MyPageHeader } from '@/features/auth/components/my-page-header';
import { ClaimPanel } from '@/features/claims/components/claim-panel';
import { hospitalQueries } from '@/features/hospitals/queries';
import { findCachedHospitalReview } from '@/features/reviews/cached-review';
import { RatingStars } from '@/features/reviews/components/rating-stars';
import { cn } from '@/lib/utils';

export function ClaimView({
  ykiho,
  reviewId,
}: {
  ykiho: string;
  reviewId: number;
}) {
  const t = useTranslations('claims.page');
  const tNav = useTranslations('nav');
  const format = useFormatter();
  const queryClient = useQueryClient();
  const hospital = useQuery(hospitalQueries.detail(ykiho));
  /** 병원 화면에서 넘어왔을 때만 후기 내용을 안다. 접수하면 목록이 다시 받아져 사라지므로 처음 값을 둔다. */
  const [review] = useState(() =>
    findCachedHospitalReview(queryClient, ykiho, reviewId),
  );
  const hospitalHref = `/hospitals/${encodeURIComponent(ykiho)}` as const;

  return (
    <>
      <SubTopBar title={t('title')} backHref={hospitalHref} />
      <MyPageHeader column="lg">
        <Breadcrumb>
          <BreadcrumbLink href="/">{tNav('home')}</BreadcrumbLink>
          {hospital.data && (
            <BreadcrumbLink href={hospitalHref}>
              {hospital.data.name}
            </BreadcrumbLink>
          )}
          <BreadcrumbCurrent>{t('title')}</BreadcrumbCurrent>
        </Breadcrumb>
        <PageTitle inBar>{t('title')}</PageTitle>
        <p className="text-body-sm text-text-secondary">{t('intro')}</p>
        <p className="text-body-sm text-text-secondary">
          {t('memberReport')}{' '}
          <a
            href="/policy/reviews#temporary"
            target="_blank"
            rel="noopener"
            className="inline-flex items-center gap-0.5 text-primary-text underline underline-offset-4 hover:decoration-2"
          >
            {t('policyLink')}
            <ExternalLink aria-hidden="true" className="size-4 shrink-0" />
            <span className="sr-only">{t('newTab')}</span>
          </a>
        </p>
      </MyPageHeader>
      <PageContainer
        className={cn(
          'flex flex-col gap-6 pt-6 pb-section md:max-w-2xl lg:pt-8',
          COLUMN_WIDTH.lg,
        )}
      >
        <section
          aria-labelledby="claim-target-title"
          className="flex flex-col gap-2 border-b border-hairline pb-6"
        >
          <h2
            id="claim-target-title"
            className="text-caption text-text-secondary"
          >
            {t('target')}
          </h2>
          {/** 내부 후기 번호는 보이지 않는다(접수에는 주소의 번호를 쓴다). 후기는 병원 이름과 아래 작성자·별점·작성일로 알아본다. */}
          {hospital.isPending ? (
            <Skeleton className="my-0.5 h-5 w-44" />
          ) : (
            <p className="text-label-bold">
              {hospital.data?.name ?? t('targetFallback')}
            </p>
          )}
          {review ? (
            <div className="flex flex-col gap-1.5">
              <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-body-sm">
                <span className="text-label-bold">
                  {review.authorName ?? t('anonymous')}
                </span>
                <RatingStars
                  rating={review.rating}
                  label={t('rating', { rating: review.rating })}
                />
                <time
                  dateTime={review.createdAt}
                  className="text-caption text-text-secondary"
                >
                  {format.dateTime(new Date(review.createdAt), 'date')}
                </time>
              </p>
              <p className="line-clamp-4 text-body-sm wrap-anywhere whitespace-pre-line">
                {review.content}
              </p>
            </div>
          ) : (
            <p className="text-body-sm text-text-secondary">
              {t('targetHint')}{' '}
              <Link
                href={`${hospitalHref}#reviews`}
                className="text-primary-text underline underline-offset-4 hover:decoration-2"
              >
                {t('openHospital')}
              </Link>
            </p>
          )}
        </section>
        <ClaimPanel reviewId={reviewId} backHref={hospitalHref} />
      </PageContainer>
    </>
  );
}
