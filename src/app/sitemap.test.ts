import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { listHospitalEntries } from '@/server/api/hospital-sitemap';
import { listItemCodes } from '@/server/api/item-codes';

import sitemap from './sitemap';

vi.mock('@/server/api/hospital-sitemap');
vi.mock('@/server/api/item-codes');

beforeEach(() => {
  vi.mocked(listItemCodes).mockResolvedValue(['ZZ0010000']);
  vi.mocked(listHospitalEntries).mockResolvedValue([]);
  vi.spyOn(console, 'warn').mockImplementation(() => {});
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

const down = new Error('502');

describe('sitemap 백엔드 장애', () => {
  it.each([
    ['항목', () => vi.mocked(listItemCodes).mockRejectedValue(down)],
    ['병원', () => vi.mocked(listHospitalEntries).mockRejectedValue(down)],
  ])(
    '실행 중 %s 목록을 읽지 못하면 던져 이전 사이트맵을 남긴다',
    async (_name, fail) => {
      fail();
      await expect(sitemap()).rejects.toBe(down);
    },
  );

  it('빌드 중에는 인기 항목만으로 만들어 빌드를 막지 않는다', async () => {
    vi.stubEnv('NEXT_PHASE', 'phase-production-build');
    vi.mocked(listItemCodes).mockRejectedValue(down);
    vi.mocked(listHospitalEntries).mockRejectedValue(down);

    const urls = (await sitemap()).map(({ url }) => url);

    expect(urls.some((url) => url.includes('/items/'))).toBe(true);
    expect(urls.some((url) => url.includes('/hospitals/'))).toBe(false);
  });
});
