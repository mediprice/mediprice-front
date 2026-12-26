import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createElement, useState } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';

import { useItemNearby } from './use-item-nearby';

it('다시 그려도 위치와 반경이 같으면 지도에 같은 검색 영역을 넘긴다', () => {
  const position = { lat: 37.5, lng: 127 };
  const searches: unknown[] = [];
  function Probe() {
    const [renders, setRenders] = useState(0);
    const { search } = useItemNearby({
      code: 'MX1220000',
      position,
      radius: 3000,
      sort: 'distance',
    });
    searches.push(search);
    if (renders === 0) setRenders(1);
    return null;
  }

  renderToStaticMarkup(
    createElement(
      QueryClientProvider,
      { client: new QueryClient() },
      createElement(Probe),
    ),
  );

  expect(searches).toHaveLength(2);
  expect(searches[1]).toBe(searches[0]);
  expect(searches[0]).toEqual({ center: position, radius: 3000 });
});
