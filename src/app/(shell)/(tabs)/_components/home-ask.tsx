'use client';

import { Search, Sparkles } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useId, useRef, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Chip } from '@/components/ui/chip';
import { PageTitle } from '@/components/ui/page-title';
import { MAX_INPUT_LENGTH } from '@/features/ai/limits';
import { queueAsk } from '@/features/ai/queued-ask';
import { LocationChip } from '@/features/map/components/location-chip';
import { startNavigation } from '@/lib/navigation/start-navigation';

import { HomeSearchForm } from './home-search-form';

type Mode = 'symptom' | 'name';
const EXAMPLES = ['shoulder', 'back', 'flu'] as const;
/** 찾는 방식 전환은 예시 칩과 구분되게 글자 링크 모양이다. */
const MODE_LINK =
  'inline-flex min-h-11 w-fit items-center gap-1 rounded-md text-label text-primary-text hover:underline';

/** 홈 첫 상자. 증상으로 물어보기(AI)와 이름으로 찾기(검색)를 같은 자리에서 바꾼다. 처음에는 증상 쪽이 열려 있다. */
export function HomeAsk() {
  const t = useTranslations('home.ask');
  const router = useRouter();
  const [mode, setMode] = useState<Mode>('symptom');
  const [text, setText] = useState('');
  const inputId = useId();
  const sectionRef = useRef<HTMLElement>(null);

  /** 누른 버튼이 사라지므로 바뀐 쪽의 입력칸으로 포커스를 옮긴다. */
  const switchMode = (next: Mode) => {
    setMode(next);
    requestAnimationFrame(() =>
      sectionRef.current
        ?.querySelector<HTMLElement>('textarea, input[type="search"]')
        ?.focus(),
    );
  };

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
      ref={sectionRef}
      aria-labelledby="home-title"
      data-tour="ask"
      className="flex flex-col gap-4 lg:gap-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
        <div className="flex min-w-0 flex-[1_1_12rem] flex-col gap-1">
          <PageTitle id="home-title">{t('title')}</PageTitle>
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
          </ul>
          <Button type="submit" size="lg">
            <Sparkles aria-hidden="true" />
            {t('submit')}
          </Button>
          <p className="text-caption text-text-tertiary">{t('costHint')}</p>
          <button
            type="button"
            className={MODE_LINK}
            onClick={() => switchMode('name')}
          >
            <Search aria-hidden="true" className="size-4" />
            {t('modes.name')}
          </button>
        </form>
      ) : (
        <div className="flex flex-col gap-3">
          <HomeSearchForm />
          <button
            type="button"
            className={MODE_LINK}
            onClick={() => switchMode('symptom')}
          >
            <Sparkles aria-hidden="true" className="size-4" />
            {t('modes.symptom')}
          </button>
        </div>
      )}
    </section>
  );
}
