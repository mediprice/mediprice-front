'use client';

import { useQuery } from '@tanstack/react-query';
import { TriangleAlert } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import { adminClaimQueries } from '@/features/admin/claim-queries';

export function OverdueClaimsNotice({
  isShowingExpired,
  onShow,
}: {
  /** 이미 기한 지난 신고를 보고 있으면 알리지 않는다. */
  isShowingExpired: boolean;
  onShow: () => void;
}) {
  const t = useTranslations('admin.claims');
  const overdue = useQuery(adminClaimQueries.count('EXPIRED_PENDING'));
  const overdueCount = overdue.data ?? 0;

  if (overdueCount === 0 || isShowingExpired) return null;

  return (
    <div
      role="status"
      className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl bg-danger-tint px-4 py-3 text-danger"
    >
      <p className="flex min-w-0 flex-[1_1_16rem] items-start gap-2 text-label-bold">
        <TriangleAlert aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
        {t('overdueNotice', { count: overdueCount })}
      </p>
      <Button variant="outline" size="sm" onClick={onShow}>
        {t('overdueShow')}
      </Button>
    </div>
  );
}
