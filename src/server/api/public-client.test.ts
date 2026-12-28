import { afterEach, describe, expect, it, vi } from 'vitest';

import { unwrap } from '@/lib/api/unwrap';

import { createPublicApi } from './public-client';

const env = vi.hoisted(() => ({
  NEXT_PUBLIC_API_URL: 'http://api.test',
  BFF_SHARED_SECRET: undefined as string | undefined,
}));
vi.mock('@/env', () => ({ env }));

afterEach(() => {
  vi.restoreAllMocks();
  env.BFF_SHARED_SECRET = undefined;
});

function mockFetch() {
  return vi
    .spyOn(globalThis, 'fetch')
    .mockImplementation(async () => Response.json({ content: [] }));
}

describe('createPublicApi', () => {
  it('백엔드 주소로 바로 부르고 조건 객체를 평평한 쿼리로 보낸다', async () => {
    const fetchMock = mockFetch();
    const api = createPublicApi({ revalidate: 300 });

    await unwrap(
      api.GET('/api/npay-items/{npayCode}/price-summary', {
        params: {
          path: { npayCode: 'MX1220000' },
          query: { condition: { sidoCode: ['110000'] } },
        },
      }),
    );

    const [request] = fetchMock.mock.calls[0] ?? [];
    expect(request).toBeInstanceOf(Request);
    expect((request as Request).url).toBe(
      'http://api.test/api/npay-items/MX1220000/price-summary?sidoCode=110000',
    );
  });

  it('쿠키·Authorization 없이 익명으로 보내고 데이터 캐시 시간과 제한 시간을 건다', async () => {
    const fetchMock = mockFetch();
    const api = createPublicApi({ revalidate: 86_400 });

    await unwrap(
      api.GET('/api/hospitals/{ykiho}', { params: { path: { ykiho: 'H1' } } }),
    );

    const [request, init] = fetchMock.mock.calls[0] ?? [];
    const headers = (request as Request).headers;
    expect(headers.get('authorization')).toBeNull();
    expect(headers.get('cookie')).toBeNull();
    expect(init).toMatchObject({ next: { revalidate: 86_400 } });
    expect(init?.signal).toBeInstanceOf(AbortSignal);
  });

  it.each([
    ['있으면 사용자 IP 없이 비밀값만 보낸다', 'secret-0123456789'],
    ['없으면 비밀값 헤더도 뺀다', undefined],
  ])('BFF 비밀값이 %s', async (_name, secret) => {
    env.BFF_SHARED_SECRET = secret;
    const fetchMock = mockFetch();

    await unwrap(createPublicApi({ revalidate: 300 }).GET('/api/regions/sido'));

    const [request, init] = fetchMock.mock.calls[0] ?? [];
    const { headers } = request as Request;
    expect(headers.get('x-mediprice-bff-secret')).toBe(secret ?? null);
    expect(headers.has('x-mediprice-client-ip')).toBe(false);
    /** 비밀값이 다른 주소로 따라가지 않게 리다이렉트를 따르지 않는다. */
    expect(init?.redirect).toBe('manual');
  });
});
