import { useFormatter, useTranslations } from 'next-intl';

import { parseLegalDate } from '@/features/legal/legal-date';

import { FactList } from './fact-list';

/** 부칙의 시행일 줄이며, null이면 "운영자 확정 필요"로 보인다. */
export function EffectiveDateFact({ date }: { date: string | null }) {
  const t = useTranslations('legal.document');
  const format = useFormatter();
  return (
    <FactList
      rows={[
        {
          label: t('effectiveDate'),
          value: date && format.dateTime(parseLegalDate(date), 'date'),
        },
      ]}
    />
  );
}
