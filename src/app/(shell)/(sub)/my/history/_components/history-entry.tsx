import { ChevronRight, X } from 'lucide-react';
import Link from 'next/link';
import { useFormatter, useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import { StatusChip } from '@/components/ui/status-chip';
import {
  historyTargetHref,
  isTargetGone,
} from '@/features/history/history-target';
import type { ViewHistory } from '@/features/history/queries';
import { cn } from '@/lib/utils';

/** 줄 전체가 다시 보기 링크다(제목 링크를 줄 크기로 넓힌다). 삭제는 링크 위에 따로 놓인 아이콘 버튼이다. */
export function HistoryEntry({
  entry,
  onRemove,
}: {
  entry: ViewHistory;
  onRemove: () => void;
}) {
  const t = useTranslations('library.history');
  const format = useFormatter();
  const href = historyTargetHref(entry);
  const isGone = isTargetGone(entry);
  const title =
    entry.type === 'KEYWORD'
      ? (entry.title ?? entry.targetKey)
      : (entry.title ?? t(`goneTitle.${entry.type}`));
  const viewedAt = (
    <time dateTime={entry.viewedAt}>
      {format.dateTime(new Date(entry.viewedAt), 'dateShort')}
    </time>
  );

  return (
    <article
      className={cn(
        'relative -mx-2 flex items-center gap-2 rounded-xl px-2 py-3.5 lg:gap-4',
        href && 'hover:bg-surface has-[a:active]:bg-surface',
      )}
    >
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <h3
          className={cn(
            'text-body font-semibold break-all',
            isGone && 'text-text-secondary',
          )}
        >
          {href ? (
            <Link
              href={href}
              className="rounded-sm after:absolute after:inset-0 after:rounded-xl"
            >
              {title}
            </Link>
          ) : (
            title
          )}
        </h3>
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-body-sm text-text-secondary">
          <span>{t(`type.${entry.type}`)}</span>
          <span aria-hidden="true" className="text-text-tertiary lg:hidden">
            ·
          </span>
          <span className="text-text-tertiary tabular-nums lg:hidden">
            {viewedAt}
          </span>
          {isGone && <StatusChip status="warning">{t('gone')}</StatusChip>}
        </p>
      </div>
      <span className="hidden shrink-0 text-body-sm text-text-tertiary tabular-nums lg:block">
        {viewedAt}
      </span>
      {href && (
        <span
          aria-hidden="true"
          className="hidden w-22 shrink-0 items-center justify-end gap-0.5 text-label-bold text-primary-text lg:inline-flex"
        >
          {t('revisit')}
          <ChevronRight className="size-4" strokeWidth={2} />
        </span>
      )}
      {!href && <span aria-hidden="true" className="hidden w-22 lg:block" />}
      <Button
        variant="ghost"
        size="icon"
        aria-label={t('removeLabel', { title })}
        /** 지운 뒤 아래 줄이 올라오므로, 두 번 누른 둘째 누름이 다음 기록까지 지우지 않게 한다. */
        onClick={(event) => {
          if (event.detail < 2) onRemove();
        }}
        className="relative z-10 -mr-2.5 shrink-0 text-text-tertiary hover:bg-danger-tint hover:text-danger active:bg-danger-tint"
      >
        <X aria-hidden="true" />
      </Button>
    </article>
  );
}
