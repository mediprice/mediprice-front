'use client';

import Form from 'next/form';
import { useTranslations } from 'next-intl';
import { useId } from 'react';

import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';
import {
  SERVICE_REGIONS,
  type ServiceRegion,
} from '@/features/regions/service-region';
import { SearchField } from '@/features/search/search-field';
import { useSearchSubmit } from '@/features/search/use-search-submit';

/**
 * JS 없이도 동작하는 GET 폼이고, JS가 있으면 문서를 다시 읽지 않고 옮긴다. 모바일은 회색 입력 줄 아래에 대상·지역 한 줄, md부터 한 줄 검색 바다.
 * 검색어가 있으면 대상·지역을 바꾸는 즉시 다시 찾는다(바꾼 것처럼 보이는데 결과가 그대로인 일이 없게).
 */
export function SearchForm({
  type,
  keyword,
  region,
}: {
  type: 'item' | 'hospital';
  keyword: string;
  region: ServiceRegion;
}) {
  const t = useTranslations('search.form');
  const tRegion = useTranslations('common.region');
  const errorId = useId();
  const { isKeywordMissing, clearKeywordError, onSubmit } = useSearchSubmit();
  return (
    <Form
      action="/search"
      onSubmit={onSubmit}
      onChange={(event) => {
        const field = event.target;
        if (
          !(
            field instanceof HTMLInputElement ||
            field instanceof HTMLSelectElement
          ) ||
          (field.name !== 'type' && field.name !== 'region')
        )
          return;
        const form = event.currentTarget;
        const query = form.elements.namedItem('q');
        if (query instanceof HTMLInputElement && query.value.trim())
          form.requestSubmit();
      }}
      role="search"
      aria-label={t('label')}
      className="flex w-full flex-col gap-2.5 md:flex-row md:flex-wrap md:items-center md:gap-2"
    >
      <SearchField
        defaultValue={keyword}
        autoFocus={!keyword}
        errorId={errorId}
        isKeywordMissing={isKeywordMissing}
        onInput={clearKeywordError}
        className="md:order-2 md:flex-1 md:pr-4"
        submitClassName="md:hidden"
      />
      {isKeywordMissing && (
        <p
          id={errorId}
          role="alert"
          className="px-4 text-caption text-danger md:order-5 md:basis-full"
        >
          {t('keywordRequired')}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 md:contents">
        <fieldset className="min-w-0 md:order-1">
          <legend className="sr-only">{t('target')}</legend>
          <div className="flex w-fit rounded-md bg-surface-strong p-1">
            {(['item', 'hospital'] as const).map((value) => (
              <label key={value} className="touch-target cursor-pointer">
                <input
                  type="radio"
                  name="type"
                  value={value}
                  defaultChecked={value === type}
                  className="peer sr-only"
                />
                <span className="flex min-h-10 items-center rounded-md px-4 text-label text-text-secondary peer-checked:bg-bg peer-checked:text-label-bold peer-checked:text-primary-text peer-checked:shadow-card peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-focus-ring">
                  {value === 'item' ? t('targetItem') : t('targetHospital')}
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="w-36 min-w-0 md:order-3">
          <Select
            name="region"
            aria-label={t('region')}
            defaultValue={region}
            className="rounded-full"
            options={SERVICE_REGIONS.map((value) => ({
              value,
              label: tRegion(value),
            }))}
          />
        </div>
      </div>

      <Button
        type="submit"
        size="md"
        elevated
        className="hidden md:order-4 md:inline-flex md:px-6"
      >
        {t('submit')}
      </Button>
    </Form>
  );
}
