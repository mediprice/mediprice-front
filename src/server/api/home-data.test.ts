import { http, HttpResponse } from 'msw';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { API, server } from '@/test/server';

import { fetchPopularItems, fetchSiteStats } from './home-data';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('fetchSiteStats', () => {
  it('통계를 돌려준다', async () => {
    server.use(
      http.get(`${API}/api/stats`, () =>
        HttpResponse.json({
          hospitalCount: 12_000,
          npayItemCount: 900,
          priceCount: 280_000,
          dataDate: '2026-11-18',
        }),
      ),
    );

    expect(await fetchSiteStats()).toEqual({
      hospitalCount: 12_000,
      npayItemCount: 900,
      priceCount: 280_000,
      dataDate: '2026-11-18',
    });
  });

  it.each([
    ['404', () => new HttpResponse(null, { status: 404 })],
    ['장애', () => HttpResponse.error()],
  ])('%s이면 로그를 남기고 null이다', async (_, resolver) => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    server.use(http.get(`${API}/api/stats`, resolver));

    expect(await fetchSiteStats()).toBeNull();
    expect(warn).toHaveBeenCalledOnce();
  });
});

describe('fetchPopularItems', () => {
  it('limit을 넘기고 순위를 돌려준다', async () => {
    let limit: string | null = null;
    server.use(
      http.get(`${API}/api/npay-items/popular`, ({ request }) => {
        limit = new URL(request.url).searchParams.get('limit');
        return HttpResponse.json([
          {
            rank: 1,
            npayCode: 'MX1220000',
            name: '도수치료',
            mdivName: null,
            sdivName: null,
          },
        ]);
      }),
    );

    expect(await fetchPopularItems(6)).toEqual([
      {
        rank: 1,
        npayCode: 'MX1220000',
        name: '도수치료',
        mdivName: null,
        sdivName: null,
      },
    ]);
    expect(limit).toBe('6');
  });

  it('실패하면 로그를 남기고 빈 배열이다', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    server.use(
      http.get(
        `${API}/api/npay-items/popular`,
        () => new HttpResponse(null, { status: 404 }),
      ),
    );

    expect(await fetchPopularItems(6)).toEqual([]);
    expect(warn).toHaveBeenCalledOnce();
  });
});
