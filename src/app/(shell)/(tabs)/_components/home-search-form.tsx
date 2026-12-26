'use client';

import { Search } from 'lucide-react';
import Form from 'next/form';
import { useTranslations } from 'next-intl';
import { useId } from 'react';

import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';
import {
  DEFAULT_REGION,
  SERVICE_REGIONS,
} from '@/features/regions/service-region';
import { useSearchSubmit } from '@/features/search/use-search-submit';

/** JS 없이도 동작하는 GET 폼이고, JS가 있으면 문서를 다시 읽지 않고 옮긴다. /search가 type·q·region 파라미터를 읽는다. */
export function HomeSearchForm() {
  const t = useTranslations('home.search');
  const tRegion = useTranslations('common.region');
  const tForm = useTranslations('search.form');
  const errorId = useId();
  const { isKeywordMissing, clearKeywordError, onSubmit } = useSearchSubmit();
  return (
    <Form
      action="/search"
      onSubmit={onSubmit}
      role="search"
      aria-label={t('label')}
      className="flex w-full min-w-0 flex-col gap-4 md:max-w-3xl md:flex-row md:items-center md:gap-2 md:rounded-xl md:bg-bg md:p-2 md:shadow-card"
    >
      <div className="flex min-w-0 flex-col rounded-xl bg-bg shadow-card md:flex-1 md:flex-row md:items-center md:rounded-none md:shadow-none">
        <fieldset className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline px-4 py-3 md:border-b-0 md:p-0">
          <legend className="sr-only">{t('target')}</legend>
          <span
            aria-hidden="true"
            className="text-caption-strong text-text-tertiary md:hidden"
          >
            {t('target')}
          </span>
          <div className="flex max-w-full min-w-0 rounded-md bg-surface-strong p-1">
            {(['item', 'hospital'] as const).map((type) => (
              <label
                key={type}
                className="touch-target min-w-0 flex-1 cursor-pointer"
              >
                <input
                  type="radio"
                  name="type"
                  value={type}
                  defaultChecked={type === 'item'}
                  className="peer sr-only"
                />
                <span className="flex min-h-10 items-center justify-center rounded-md px-3 text-label text-text-secondary peer-checked:bg-bg peer-checked:text-label-bold peer-checked:text-primary-text peer-checked:shadow-card peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-focus-ring md:px-4">
                  {type === 'item' ? t('targetItem') : t('targetHospital')}
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <label className="flex flex-col gap-1 border-b border-hairline px-4 py-3 md:flex-1 md:border-b-0 md:py-0">
          <span className="text-caption-strong text-text-tertiary md:sr-only">
            {t('keyword')}
          </span>
          <span className="flex items-center gap-2.5">
            <Search
              aria-hidden="true"
              className="size-5 shrink-0 text-text-tertiary"
              strokeWidth={1.75}
            />
            <input
              name="q"
              type="search"
              onInput={clearKeywordError}
              aria-invalid={isKeywordMissing || undefined}
              aria-describedby={isKeywordMissing ? errorId : undefined}
              enterKeyHint="search"
              autoComplete="off"
              placeholder={t('keywordPlaceholder')}
              className="min-h-11 w-full min-w-0 rounded-md bg-transparent text-field text-text-primary -outline-offset-2 placeholder:text-text-tertiary"
            />
          </span>
          {isKeywordMissing && (
            <span
              id={errorId}
              role="alert"
              className="text-caption text-danger"
            >
              {tForm('keywordRequired')}
            </span>
          )}
        </label>

        <label className="flex flex-col gap-1 px-4 py-3 md:w-44 md:border-l md:border-hairline md:py-0">
          <span className="text-caption-strong text-text-tertiary md:sr-only">
            {t('region')}
          </span>
          <Select
            name="region"
            aria-label={t('region')}
            defaultValue={DEFAULT_REGION}
            variant="bare"
            className="min-h-11"
            options={SERVICE_REGIONS.map((value) => ({
              value,
              label: tRegion(value),
            }))}
          />
        </label>
      </div>

      <Button type="submit" elevated className="w-full md:w-auto md:px-8">
        {t('submit')}
      </Button>
    </Form>
  );
}
