'use client';

import { useInfiniteQuery } from '@tanstack/react-query';
import { Lock, MessageSquareText, PenLine } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { SectionHeader } from '@/components/ui/section-header';
import { Skeleton } from '@/components/ui/skeleton';
import { useLoginGuard, useSession } from '@/features/auth/use-session';
import { useWhenOnline } from '@/features/feedback/require-online';
import { ReviewNoticeBanner } from '@/features/reviews/components/review-notice-banner';
import { reviewQueries } from '@/features/reviews/queries';
import { useReviewNotice } from '@/features/reviews/review-notice';
import { reviewWriteHref } from '@/features/reviews/write-href';
import { startNavigation } from '@/lib/navigation/start-navigation';

import { ReviewCard } from './review-card';
import { SectionError } from './section-error';
import { useStickyError } from './use-sticky-error';

/** 병원 후기 목록. 작성·수정·삭제·신고는 로그인이 필요해 누를 때 로그인을 먼저 묻는다. */
export function ReviewSection({ ykiho }: { ykiho: string }) {
  const t = useTranslations('hospitals.detail.reviews');
  const tReviews = useTranslations('reviews.section');
  const whenOnline = useWhenOnline();
  const router = useRouter();
  const { status } = useSession();
  const guard = useLoginGuard();
  const [notice, setNotice] = useReviewNotice(ykiho);
  const reviews = useInfiniteQuery(reviewQueries.hospital(ykiho));
  const failure = useStickyError(reviews.error, () => reviews.refetch());
  const items = reviews.data?.pages.flatMap((page) => page.content) ?? [];
  const total = reviews.data?.pages[0]?.totalElements;

  return (
    <section
      id="reviews"
      aria-labelledby="reviews-title"
      className="-mx-page flex scroll-mt-14 flex-col gap-4 border-t-[10px] border-surface pt-7 px-page"
    >
      <SectionHeader
        id="reviews-title"
        title={t('title')}
        description={
          total != null && total > 0
            ? tReviews('count', { count: total })
            : undefined
        }
        action={
          <Button
            variant="tint"
            size="sm"
            onClick={guard('review', () => {
              const href = reviewWriteHref(ykiho);
              if (startNavigation(href)) router.push(href);
            })}
          >
            <PenLine aria-hidden="true" />
            {tReviews('write')}
          </Button>
        }
      />
      {status === 'anonymous' && (
        <p className="flex items-center gap-1.5 text-caption text-text-secondary">
          <Lock aria-hidden="true" className="size-4" />
          {t('loginNote')}
        </p>
      )}
      {notice && !reviews.isPending && <ReviewNoticeBanner kind={notice} />}

      {failure.error ? (
        <SectionError
          error={failure.error}
          isRetrying={failure.isRetrying}
          onRetry={() => void failure.retry()}
        />
      ) : reviews.isPending ? (
        <ul aria-busy="true" className="divide-y divide-hairline">
          {[0, 1].map((index) => (
            <li key={index} className="space-y-2 py-4">
              <Skeleton className="h-5 w-40" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-56 max-w-full" />
            </li>
          ))}
        </ul>
      ) : items.length === 0 ? (
        <EmptyState
          icon={<MessageSquareText />}
          title={t('emptyTitle')}
          description={t('emptyDescription')}
          className="py-10"
        />
      ) : (
        <ul className="flex flex-col divide-y divide-hairline">
          {items.map((review) => (
            <li key={review.id}>
              <ReviewCard
                review={review}
                onDeleted={() => setNotice('deleted')}
              />
            </li>
          ))}
        </ul>
      )}

      {reviews.hasNextPage && (
        <Button
          variant="outline"
          size="md"
          className="w-full"
          isLoading={reviews.isFetchingNextPage}
          onClick={whenOnline(
            () => void reviews.fetchNextPage({ cancelRefetch: false }),
          )}
        >
          {t('more')}
        </Button>
      )}
    </section>
  );
}
