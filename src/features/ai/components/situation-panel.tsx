'use client';

import { ChevronRight } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import {
  ResponsiveDialog,
  ResponsiveDialogContent,
} from '@/components/ui/responsive-dialog';
import { useConversation } from '@/features/ai/conversation-store';
import { useMediaQuery } from '@/lib/use-media-query';
import { cn } from '@/lib/utils';

import { SituationFields } from './situation-fields';

/** 데스크톱은 옆 칸 맨 위에 펼쳐 두고, 모바일은 대화 위 한 줄 요약을 누르면 시트로 연다. */
export function SituationPanel({
  placement,
}: {
  /** 데스크톱은 옆 칸(rail), 모바일은 대화 위(chat)에 두고 화면 폭에 맞는 자리에서만 그린다. */
  placement: 'chat' | 'rail';
}) {
  const t = useTranslations('ai.situation');
  const tAge = useTranslations('ai.situation.age.bands');
  const context = useConversation((state) => state.context);
  const needsLocation = useConversation((state) => state.needsLocation);
  const isDesktop = useMediaQuery('(min-width: 64rem)');
  const [isOpen, setIsOpen] = useState(false);
  const isLocationNeeded = needsLocation && !context.location;

  if (isDesktop !== (placement === 'rail')) return null;
  if (isDesktop) {
    return (
      <section
        aria-labelledby="ai-situation-title"
        className="flex flex-col pb-4"
      >
        <h2 id="ai-situation-title" className="text-label-bold">
          {t('title')}
        </h2>
        <p className="text-body-sm text-text-secondary">{t('description')}</p>
        <SituationFields isLocationNeeded={isLocationNeeded} />
      </section>
    );
  }

  const summary = [
    context.location?.label,
    context.ageBand && context.ageBand !== 'none'
      ? tAge(context.ageBand)
      : null,
    context.allergies.trim() ? t('allergy.has') : null,
  ].filter(Boolean);
  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className={cn(
          'flex min-h-12 w-full items-center gap-2 border-b border-hairline bg-bg py-2 px-page text-left',
          isLocationNeeded && 'bg-warning-tint',
        )}
      >
        <span className="text-label-bold">{t('title')}</span>
        <span className="min-w-0 flex-1 truncate text-body-sm text-text-secondary">
          {summary.length > 0 ? summary.join(' · ') : t('empty')}
        </span>
        <ChevronRight
          aria-hidden="true"
          className="size-4 shrink-0 text-text-tertiary"
        />
      </button>
      <ResponsiveDialog open={isOpen} onOpenChange={setIsOpen}>
        <ResponsiveDialogContent
          title={t('title')}
          description={t('description')}
        >
          <SituationFields isLocationNeeded={isLocationNeeded} />
        </ResponsiveDialogContent>
      </ResponsiveDialog>
    </>
  );
}
