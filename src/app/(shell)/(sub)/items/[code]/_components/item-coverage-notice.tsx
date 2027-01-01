import { ExternalLink, Info } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { coverageNotice } from '@/features/npay/coverage-notice';

export function ItemCoverageNotice({ code }: { code: string }) {
  const t = useTranslations('items');
  const coverage = coverageNotice(code);
  if (!coverage) return null;

  return (
    <div
      role="note"
      className="flex items-start gap-2 rounded-lg bg-surface px-4 py-3 text-body-sm"
    >
      <Info
        aria-hidden="true"
        className="mt-0.5 size-5 shrink-0 text-primary"
      />
      <div className="flex min-w-0 flex-col gap-1">
        <p className="font-semibold">
          {t(`coverageNotice.${coverage.id}.title`)}
        </p>
        <p className="text-text-secondary">
          {t(`coverageNotice.${coverage.id}.body`)}
        </p>
        <a
          href={coverage.sourceUrl}
          target="_blank"
          rel="noopener"
          className="inline-flex min-h-11 w-fit items-center gap-1 text-primary-text underline underline-offset-4 hover:decoration-2"
        >
          {t('coverageNotice.source')}
          <ExternalLink aria-hidden="true" className="size-4 shrink-0" />
          <span className="sr-only">{t('coverageNotice.newTab')}</span>
        </a>
      </div>
    </div>
  );
}
