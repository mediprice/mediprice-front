'use client';

import Form from 'next/form';
import { useTranslations } from 'next-intl';
import { useId } from 'react';

import { SearchField } from '@/features/search/search-field';
import { useSearchSubmit } from '@/features/search/use-search-submit';

/** JS 없이도 동작하도록 GET 폼으로 둔다. */
export function HomeSearchForm() {
  const t = useTranslations('search.form');
  const errorId = useId();
  const { isKeywordMissing, clearKeywordError, onSubmit } = useSearchSubmit();
  return (
    <Form
      action="/search"
      onSubmit={onSubmit}
      role="search"
      aria-label={t('label')}
      className="flex flex-col gap-2"
    >
      <SearchField
        errorId={errorId}
        isKeywordMissing={isKeywordMissing}
        onInput={clearKeywordError}
      />
      {isKeywordMissing && (
        <p id={errorId} role="alert" className="px-4 text-caption text-danger">
          {t('keywordRequired')}
        </p>
      )}
    </Form>
  );
}
