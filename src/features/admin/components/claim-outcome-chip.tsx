import { useTranslations } from 'next-intl';

import { StatusChip } from '@/components/ui/status-chip';
import type { AdminClaim } from '@/features/admin/claim-api';
import { claimOutcome } from '@/features/admin/claim-labels';

export function ClaimOutcomeChip({
  claim,
}: {
  claim: Pick<AdminClaim, 'status' | 'action'>;
}) {
  const t = useTranslations('admin.claims.outcome');
  const outcome = claimOutcome(claim);
  const isOpen = outcome === 'pending' || outcome === 'overdue';
  return (
    <StatusChip
      status={isOpen ? 'warning' : 'positive'}
      className={
        outcome === 'overdue' ? 'bg-danger-tint text-danger' : undefined
      }
    >
      {t(outcome)}
    </StatusChip>
  );
}
