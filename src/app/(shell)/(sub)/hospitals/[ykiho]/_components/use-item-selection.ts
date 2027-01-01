'use client';

import { useState } from 'react';

import type { VariantSelection } from '@/features/hospitals/detail-links';

import { priceRowKey } from './price-row-key';
import { scrollWithin } from './section-nav';

const DEFAULT_EXPECTED_ROWS = 3;

/** 서버 왕복 없이 history.replaceState로만 주소(item, variant, price)를 맞춘다. */
function syncItemParams(code: string | null, variant: VariantSelection | null) {
  const url = new URL(window.location.href);
  if (code) url.searchParams.set('item', code);
  else url.searchParams.delete('item');
  if (code && variant) {
    url.searchParams.set('variant', variant.name);
    if (variant.price == null) url.searchParams.delete('price');
    else url.searchParams.set('price', String(variant.price));
  } else {
    url.searchParams.delete('variant');
    url.searchParams.delete('price');
  }
  window.history.replaceState(window.history.state, '', url);
}

/** 고른 항목·세부 항목을 주소와 맞추고, 고르거나 지울 때 선택 카드나 목록의 그 행으로 스크롤과 포커스를 옮긴다. */
export function useItemSelection({
  initialItem,
  initialVariant,
  scrollRoot,
}: {
  initialItem: string | null;
  initialVariant: VariantSelection | null;
  scrollRoot: HTMLElement | null;
}) {
  const [item, setItem] = useState(initialItem);
  const [variant, setVariant] = useState(initialVariant);
  const [expectedRows, setExpectedRows] = useState(DEFAULT_EXPECTED_ROWS);
  /** 목록에서 골랐으면 선택 카드의 "목록으로 돌아가기"가 이 행으로 돌아온다. */
  const [listRow, setListRow] = useState<string | null>(null);

  function selectItem(
    code: string | null,
    nextVariant: VariantSelection | null = null,
    variantCount = DEFAULT_EXPECTED_ROWS,
  ) {
    setItem(code);
    setVariant(nextVariant);
    setExpectedRows(variantCount);
    syncItemParams(code, nextVariant);
    if (code) {
      setListRow(nextVariant ? priceRowKey(code, nextVariant) : null);
      requestAnimationFrame(() => {
        const card = document.getElementById('selected-item');
        if (card) scrollWithin(scrollRoot, card, 'start');
        card?.focus({ preventScroll: true });
      });
    } else {
      setListRow(null);
    }
  }

  /** 고른 행이 사라졌으면(다른 조건으로 검색) 목록 머리로 간다. */
  function returnToList(row: string | null) {
    requestAnimationFrame(() => {
      const target =
        (row &&
          document.querySelector<HTMLElement>(
            `[data-price-row="${CSS.escape(row)}"]`,
          )) ||
        document.getElementById('prices');
      if (target) scrollWithin(scrollRoot, target, 'center');
      target?.focus({ preventScroll: true });
    });
  }

  return {
    item,
    variant,
    expectedRows,
    selectItem,
    changeVariant: (next: VariantSelection) => {
      setVariant(next);
      syncItemParams(item, next);
    },
    clear: () => {
      selectItem(null);
      if (listRow) returnToList(listRow);
    },
    /** 아래 목록에서 골랐을 때만 있다. */
    backToList: listRow ? () => returnToList(listRow) : undefined,
  };
}
