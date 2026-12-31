'use client';

import { useQuery } from '@tanstack/react-query';
import { ChevronLeft } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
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
import { Button } from '@/components/ui/button';
import { PageTitle } from '@/components/ui/page-title';
import { LoginRequired } from '@/features/auth/components/login-required';
import { MyPageHeader } from '@/features/auth/components/my-page-header';
import { MySideNav } from '@/features/auth/components/my-side-nav';
import { useSession } from '@/features/auth/use-session';
import { LeaveConfirmDialog } from '@/features/feedback/leave-confirm-dialog';
import { hospitalQueries } from '@/features/hospitals/queries';
import {
  clearReviewDraft,
  reviewDraftKey,
} from '@/features/reviews/review-draft';
import { setReviewNotice } from '@/features/reviews/review-notice';
import type { ReviewWriteFrom } from '@/features/reviews/write-href';
import { startNavigation } from '@/lib/navigation/start-navigation';
import { useLeaveGuard } from '@/lib/navigation/use-leave-guard';
import { cn } from '@/lib/utils';

import { ReviewWriteBody } from './review-write-body';
import { TargetHospitalCard } from './target-hospital-card';

export function ReviewWriteView({
  ykiho,
  editId,
  from,
}: {
  ykiho: string;
  editId: number | null;
  from: ReviewWriteFrom;
}) {
  const t = useTranslations('reviews.write');
  const tMenu = useTranslations('mypage.menu');
  const tNav = useTranslations('nav');
  const router = useRouter();
  const hospital = useQuery(hospitalQueries.detail(ykiho));
  const { status } = useSession();
  const isMyContext = from === 'my';
  const [isDirty, setIsDirty] = useState(false);
  const leave = useLeaveGuard(isDirty);
  const hospitalHref = `/hospitals/${encodeURIComponent(ykiho)}` as const;
  const backHref = isMyContext ? ('/my/reviews' as const) : hospitalHref;
  const title = editId ? t('titleEdit') : t('title');

  return (
    <div>
      <SubTopBar title={title} backHref={backHref} />
      <MyPageHeader
        className="max-lg:hidden"
        column={isMyContext ? undefined : 'md'}
      >
        {isMyContext ? (
          <Breadcrumb>
            <BreadcrumbLink href="/my">{tNav('my')}</BreadcrumbLink>
            <BreadcrumbLink href="/my/reviews">
              {tMenu('reviews')}
            </BreadcrumbLink>
            <BreadcrumbCurrent>{title}</BreadcrumbCurrent>
          </Breadcrumb>
        ) : (
          <Breadcrumb>
            <BreadcrumbLink href="/">{tNav('home')}</BreadcrumbLink>
            {hospital.data && (
              <BreadcrumbLink href={hospitalHref}>
                {hospital.data.name}
              </BreadcrumbLink>
            )}
            <BreadcrumbCurrent>{title}</BreadcrumbCurrent>
          </Breadcrumb>
        )}
        <PageTitle>{title}</PageTitle>
      </MyPageHeader>
      <h1 className="sr-only lg:hidden">{title}</h1>
      <PageContainer
        className={
          isMyContext
            ? 'pt-4 pb-section lg:grid lg:grid-cols-[14rem_minmax(0,42rem)] lg:items-start lg:gap-8 lg:pt-0'
            : cn('pt-4 pb-section lg:pt-0', COLUMN_WIDTH.md)
        }
      >
        {isMyContext && <MySideNav />}
        {status === 'anonymous' ? (
          /** 로그인 전에도 어느 병원의 후기인지와 돌아갈 길을 보여 준다. */
          <div className="flex flex-col gap-6">
            <TargetHospitalCard ykiho={ykiho} />
            <LoginRequired reason="review">{null}</LoginRequired>
            <Button asChild variant="ghost" size="md" className="w-fit">
              <Link href={backHref}>
                <ChevronLeft aria-hidden="true" />
                {isMyContext ? t('backToMyReviews') : t('backToHospital')}
              </Link>
            </Button>
          </div>
        ) : (
          <LoginRequired reason="review">
            <ReviewWriteBody
              ykiho={ykiho}
              editId={editId}
              backHref={backHref}
              onDirtyChange={setIsDirty}
              onCancel={() => leave.requestLeave(backHref)}
              onSaved={() => {
                setIsDirty(false);
                setReviewNotice(
                  isMyContext ? 'my' : ykiho,
                  editId ? 'updated' : 'created',
                );
                startNavigation(backHref);
                router.replace(backHref);
              }}
            />
          </LoginRequired>
        )}
      </PageContainer>
      <LeaveConfirmDialog
        open={leave.pendingHref != null}
        onLeave={() => {
          /** 쓰던 글을 버리고 나가기로 했으므로 초안도 남기지 않는다. */
          clearReviewDraft(reviewDraftKey(ykiho, editId ?? undefined));
          leave.confirmLeave();
        }}
        onStay={leave.cancelLeave}
      />
    </div>
  );
}
