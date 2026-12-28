import { NextIntlClientProvider } from 'next-intl';
import { type ComponentProps, createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import common from '@/i18n/messages/ko/common.json';
import items from '@/i18n/messages/ko/items.json';

import { NearbyView } from './nearby-view';
import { useItemNearby } from './use-item-nearby';

vi.mock('./use-item-nearby');
vi.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams(),
  usePathname: () => '/items/MX1220000',
  useRouter: () => ({}),
}));
vi.mock('@tanstack/react-query', async (original) => ({
  ...(await original<object>()),
  useQuery: () => ({ data: undefined }),
}));
vi.mock('@/features/map/components/lazy-hospital-map', () => ({
  LazyHospitalMap: () => null,
}));

function render(query: { isPending: boolean; isError: boolean }) {
  vi.mocked(useItemNearby).mockReturnValue({
    query,
    hospitals: [],
    search: { center: { lat: 37.5, lng: 127 }, radius: 3000 },
  } as unknown as ReturnType<typeof useItemNearby>);
  return renderToStaticMarkup(
    createElement(
      NextIntlClientProvider,
      { locale: 'ko', messages: { common, items } } as ComponentProps<
        typeof NextIntlClientProvider
      >,
      createElement(NearbyView, {
        code: 'MX1220000',
        position: { lat: 37.5, lng: 127 },
        onShowRegional: () => {},
      }),
    ),
  );
}

describe('NearbyView', () => {
  it('불러오지 못하면 병원이 없다고 하지 않고 다시 시도를 보인다', () => {
    const html = render({ isPending: false, isError: true });
    expect(html).toContain(items.nearby.error);
    expect(html).toContain(common.actions.retry);
    expect(html).not.toContain(items.nearby.empty);
  });

  it('성공했는데 병원이 없으면 빈 안내를 보인다', () => {
    const html = render({ isPending: false, isError: false });
    expect(html).toContain(items.nearby.empty);
    expect(html).not.toContain(items.nearby.error);
  });
});
