'use client';

import { useQuery } from '@tanstack/react-query';
import { PencilLine } from 'lucide-react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import { reviewQueries } from '@/features/reviews/queries';
import { reviewWriteHref } from '@/features/reviews/write-href';

/** 한 병원에는 후기를 하나만 쓸 수 있어, 쓴 후기를 찾으면 고치러 못 찾으면 내 후기 목록으로 보낸다. */
export function AlreadyWrittenNotice({ ykiho }: { ykiho: string }) {
  const t = useTranslations('reviews.form');
  const existing = useQuery(reviewQueries.myReviewAtHospital(ykiho));
  const href = existing.data
    ? reviewWriteHref(ykiho, { edit: existing.data.id })
    : ('/my/reviews' as const);
  return (
    <div
      role="alert"
      className="flex flex-col gap-3 rounded-xl bg-surface px-4 py-4 lg:px-5"
    >
      <div className="flex flex-col gap-0.5">
        <p className="text-label-bold">{t('alreadyWrittenTitle')}</p>
        <p className="text-body-sm text-text-secondary">
          {t('alreadyWrittenDescription')}
        </p>
      </div>
      <Button asChild variant="tint" size="md" className="w-fit">
        <Link href={href}>
          <PencilLine aria-hidden="true" />
          {t('alreadyWrittenEdit')}
        </Link>
      </Button>
    </div>
  );
}
