import { createTranslator } from 'next-intl';
import { describe, expect, it, vi } from 'vitest';

import metadata from '@/i18n/messages/ko/metadata.json';

import manifest from './manifest';

vi.mock('next-intl/server', () => ({
  getTranslations: () =>
    Promise.resolve(
      createTranslator({
        locale: 'ko',
        messages: { metadata },
        namespace: 'metadata',
      }),
    ),
}));

describe('manifest', () => {
  it('설치한 앱을 주소가 바뀌어도 같은 앱으로 알아보게 id를 둔다', async () => {
    expect((await manifest()).id).toBe('/');
  });

  it('안드로이드 둥근 아이콘용 maskable 아이콘을 따로 둔다', async () => {
    const { icons = [] } = await manifest();
    expect(icons).toContainEqual({
      src: '/icon/maskable',
      sizes: '512x512',
      type: 'image/png',
      purpose: 'maskable',
    });
  });

  it('앱 아이콘을 길게 누르면 지도·AI·검색으로 바로 간다', async () => {
    const { shortcuts = [] } = await manifest();
    expect(shortcuts.map(({ url }) => url)).toEqual(['/map', '/ai', '/search']);
    for (const shortcut of shortcuts) expect(shortcut.name).toBeTruthy();
  });
});
