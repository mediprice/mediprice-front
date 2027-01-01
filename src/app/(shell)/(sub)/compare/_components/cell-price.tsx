import { useTranslations } from 'next-intl';

import { cn } from '@/lib/utils';

/** 좁은 열(모바일 144px)에서 금액은 한 줄로 두고, 넘칠 때만 "~" 뒤에서 줄을 바꾼다. */
export function CellPrice({
  min,
  max,
  className,
}: {
  min: number | null | undefined;
  max: number | null | undefined;
  className?: string;
}) {
  const t = useTranslations('common.price');
  const low = min ?? max;
  const high = max ?? min;
  let isMaxNext = false;
  if (low == null || high == null) {
    return (
      <span className={cn('text-text-tertiary', className)}>{t('none')}</span>
    );
  }
  return (
    <span className={cn('tabular-nums', className)}>
      {low === high
        ? t('won', { amount: low })
        : t.rich('rangeParts', {
            min: low,
            max: high,
            amount: (chunks) => {
              const isMax = isMaxNext;
              isMaxNext = true;
              return (
                <>
                  {isMax && <wbr />}
                  <span className="whitespace-nowrap">{chunks}</span>
                </>
              );
            },
          })}
    </span>
  );
}
