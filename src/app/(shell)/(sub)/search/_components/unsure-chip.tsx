'use client';

import { MessageCircleQuestion } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';

import { Chip } from '@/components/ui/chip';
import { queueAsk } from '@/features/ai/queued-ask';
import { startNavigation } from '@/lib/navigation/start-navigation';

/** 바로 보내지 않고 AI 입력창에만 채워, 하루 이용 횟수를 쓰지 않는다. */
export function UnsureChip({ name }: { name: string }) {
  const t = useTranslations('search.category');
  const router = useRouter();
  return (
    <Chip
      type="button"
      onClick={() => {
        if (!startNavigation('/ai')) return;
        queueAsk(t('unsureDraft', { name }), 'draft');
        router.push('/ai');
      }}
    >
      <MessageCircleQuestion aria-hidden="true" className="size-4" />
      {t('unsure')}
    </Chip>
  );
}
