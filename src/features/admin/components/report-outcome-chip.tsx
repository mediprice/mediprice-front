import { useTranslations } from 'next-intl';

import { StatusChip } from '@/components/ui/status-chip';
import type { AdminReport } from '@/features/admin/queries';
import { reportOutcome } from '@/features/admin/report-labels';

export function ReportOutcomeChip({ report }: { report: AdminReport }) {
  const t = useTranslations('admin.reports.outcome');
  const outcome = reportOutcome(report);
  return (
    <StatusChip status={outcome === 'pending' ? 'warning' : 'positive'}>
      {t(outcome)}
    </StatusChip>
  );
}
