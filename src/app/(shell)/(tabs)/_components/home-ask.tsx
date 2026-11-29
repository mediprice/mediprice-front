'use client';

import { Search, Sparkles } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useId, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Chip } from '@/components/ui/chip';
import { MAX_INPUT_LENGTH } from '@/features/ai/limits';
import { queueAsk } from '@/features/ai/queued-ask';
import { LocationChip } from '@/features/map/components/location-chip';

import { HomeSearchForm } from './home-search-form';

type Mode = 'symptom' | 'name';
const EXAMPLES = ['shoulder', 'back', 'flu'] as const;

/** 홈 첫 상자. 증상으로 물어보기(AI)와 이름으로 찾기(검색)를 같은 자리에서 바꾼다. 처음에는 증상 쪽이 열려 있다. */
export function HomeAsk() {
  const t = useTranslations('home.ask');
  const router = useRouter();
  const [mode, setMode] = useState<Mode>('symptom');
  const [text, setText] = useState('');
  const inputId = useId();

  const ask = (value: string) => {
    if (!value.trim()) {
      document.getElementById(inputId)?.focus();
      return;
    }
    queueAsk(value, 'send');
    router.push('/ai');
  };

  return (
    <section
      aria-labelledby="home-title"
      data-tour="ask"
      className="flex flex-col gap-4 lg:gap-5"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-1">
          <h1 id="home-title" className="text-title lg:text-hero">
            {t('title')}
          </h1>
          <p className="text-body-sm text-text-secondary lg:text-body-lg">
            {t('subtitle')}
          </p>
        </div>
        <LocationChip className="-mr-1" data-tour="location" />
      </div>
      {mode === 'symptom' ? (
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
            rows={3}
            className="w-full resize-none rounded-2xl bg-surface px-4 py-3.5 text-field placeholder:text-text-tertiary focus-visible:bg-bg focus-visible:outline-2 focus-visible:outline-primary lg:min-h-36"
          />
          <ul className="flex flex-wrap gap-2" aria-label={t('examplesLabel')}>
            {EXAMPLES.map((key) => (
              <li key={key}>
                <Chip
                  type="button"
                  onClick={() => setText(t(`examples.${key}`))}
                >
                  {t(`examples.${key}`)}
                </Chip>
              </li>
            ))}
            <li>
              <Chip type="button" onClick={() => setMode('name')}>
                <Search aria-hidden="true" className="size-4" />
                {t('modes.name')}
              </Chip>
            </li>
          </ul>
          <Button type="submit" size="lg">
            <Sparkles aria-hidden="true" />
            {t('submit')}
          </Button>
          <p className="text-caption text-text-tertiary">{t('costHint')}</p>
        </form>
      ) : (
        <div className="flex flex-col gap-3">
          <HomeSearchForm />
          <Chip
            type="button"
            className="w-fit"
            onClick={() => setMode('symptom')}
          >
            <Sparkles aria-hidden="true" className="size-4" />
            {t('modes.symptom')}
          </Chip>
        </div>
      )}
    </section>
  );
}
