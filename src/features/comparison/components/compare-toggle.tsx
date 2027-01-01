'use client';

import { Check, Plus } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useId } from 'react';

import { Button } from '@/components/ui/button';
import { isNpayCode, MAX_COMPARE } from '@/features/comparison/compare-params';
import { useCompareStore } from '@/features/comparison/compare-store';
import { showToast } from '@/features/feedback/toast-store';
import { cn } from '@/lib/utils';

/** 3곳이 차도 포커스와 누름은 남겨(aria-disabled), 눌렀을 때 토스트가 이유를 보여 주고 읽어 준다. */
export function CompareToggle({
  ykiho,
  name,
  itemCode,
  className,
}: {
  ykiho: string;
  name: string;
  /** 담은 화면의 항목이고, 비교 화면에서 이 항목의 가격을 먼저 보여 준다. */
  itemCode?: string | null;
  className?: string;
}) {
  const t = useTranslations('comparison.toggle');
  const hintId = useId();
  const isAdded = useCompareStore((state) =>
    state.hospitals.some((hospital) => hospital.ykiho === ykiho),
  );
  const isFull = useCompareStore(
    (state) => state.hospitals.length >= MAX_COMPARE,
  );
  const isBlocked = isFull && !isAdded;
  const add = useCompareStore((state) => state.add);
  const remove = useCompareStore((state) => state.remove);

  /** 빠르게 두 번 누른 둘째 누름은 Button이 버려서, 담았다가 바로 빠지지 않는다. */
  function handleClick() {
    if (isAdded) {
      remove(ykiho);
      return;
    }
    const result = add({
      ykiho,
      name,
      itemCode: isNpayCode(itemCode) ? itemCode : null,
    });
    /** 가득 찼다는 이유는 화면 어디서 눌러도 같은 토스트 하나로 알린다(비교함 바가 없는 탭 화면에서도). */
    if (result === 'full') showToast(t('full', { max: MAX_COMPARE }));
  }

  return (
    <>
      <Button
        variant={isAdded ? 'outline' : 'tint'}
        size="sm"
        aria-label={t(isAdded ? 'addedNamed' : 'addNamed', { name })}
        aria-pressed={isAdded}
        aria-disabled={isBlocked || undefined}
        aria-describedby={isBlocked ? hintId : undefined}
        onClick={handleClick}
        className={cn(
          'z-10 inactive:pointer-events-auto inactive:cursor-not-allowed',
          isAdded &&
            'border-primary bg-primary-tint text-primary-text hover:bg-primary-tint-hover active:bg-primary-tint-pressed',
          className,
        )}
      >
        {isAdded ? <Check aria-hidden="true" /> : <Plus aria-hidden="true" />}
        {isAdded ? t('added') : t('add')}
      </Button>
      {isBlocked && (
        <span id={hintId} className="sr-only">
          {t('full', { max: MAX_COMPARE })}
        </span>
      )}
    </>
  );
}
