'use client';

import { Sparkles } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useId, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Chip } from '@/components/ui/chip';
import { PageTitle } from '@/components/ui/page-title';
import { MAX_INPUT_LENGTH } from '@/features/ai/limits';
import { queueAsk } from '@/features/ai/queued-ask';
import { LocationChip } from '@/features/map/components/location-chip';
import { startNavigation } from '@/lib/navigation/start-navigation';

import { HomeSearchForm } from './home-search-form';

const EXAMPLES = ['shoulder', 'back', 'flu'] as const;

/** 홈 첫 상자. 맨 위에 이름 검색 한 줄을 늘 두고, 그 아래에서 증상으로 물어본다(AI). */
export function HomeAsk() {
  const t = useTranslations('home.ask');
  const router = useRouter();
  const [text, setText] = useState('');
  const inputId = useId();

  const ask = (value: string) => {
    if (!value.trim()) {
      document.getElementById(inputId)?.focus();
      return;
    }
    if (!startNavigation('/ai')) return;
    queueAsk(value, 'send');
    router.push('/ai');
  };

  return (
    <section
      aria-labelledby="home-title"
      data-tour="ask"
      className="flex flex-col gap-4 lg:gap-5"
    >
      <HomeSearchForm />
      <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
        <div className="flex min-w-0 flex-[1_1_12rem] flex-col gap-1">
          <PageTitle id="home-title">{t('title')}</PageTitle>
          <p className="text-body-sm text-text-secondary lg:text-body-lg">
            {t('subtitle')}
          </p>
        </div>
        <LocationChip className="-mr-1" data-tour="location" />
      </div>
      <form
        className="flex flex-col gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          ask(text);
        }}
      >
        <label htmlFor={inputId} className="sr-only">
          {t('inputLabel')}
        </label>
        <textarea
          id={inputId}
          value={text}
          maxLength={MAX_INPUT_LENGTH}
          onChange={(event) => setText(event.target.value)}
          placeholder={t('placeholder')}
          rows={2}
          className="w-full resize-none rounded-2xl bg-surface px-4 py-3.5 text-field placeholder:text-text-tertiary focus-visible:bg-bg focus-visible:outline-2 focus-visible:outline-primary lg:min-h-36"
        />
        <ul className="flex flex-wrap gap-2" aria-label={t('examplesLabel')}>
          {EXAMPLES.map((key) => (
            <li key={key}>
              <Chip type="button" onClick={() => setText(t(`examples.${key}`))}>
                {t(`examples.${key}`)}
              </Chip>
            </li>
          ))}
        </ul>
        <Button type="submit" size="lg">
          <Sparkles aria-hidden="true" />
          {t('submit')}
        </Button>
        <p className="text-caption text-text-tertiary">{t('costHint')}</p>
      </form>
    </section>
  );
}
