import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';

import { sessionCookieNames } from '@/server/bff/cookies';
import { bffRequest } from '@/test/request';
import { API, server } from '@/test/server';

import { DELETE, GET, PATCH, POST, PUT } from './route';

const { access: ACCESS_COOKIE, signedIn: SIGNED_IN_COOKIE } =
  sessionCookieNames();

const ctx = (...path: string[]) => ({ params: Promise.resolve({ path }) });
const withAccess = { [ACCESS_COOKIE]: 'a1' };

describe('GET /bff/api/**', () => {
  it.each([
    [
      '다른 사이트의 요청',
      { 'sec-fetch-site': 'cross-site', 'sec-fetch-mode': 'cors' },
    ],
    [
      '주소창·링크 이동',
      { 'sec-fetch-site': 'none', 'sec-fetch-mode': 'navigate' },
    ],
    [
      '다른 사이트에서 연 링크',
      { 'sec-fetch-site': 'cross-site', 'sec-fetch-mode': 'navigate' },
    ],
  ])('%s: 백엔드를 부르지 않고 403이다', async (_name, headers) => {
    let called = false;
    server.use(
      http.get(`${API}/api/users/me`, () => {
        called = true;
        return HttpResponse.json({});
      }),
    );

    const response = await GET(
      bffRequest('/bff/api/users/me', { cookies: withAccess, headers }),
      ctx('users', 'me'),
    );

    expect(response.status).toBe(403);
    expect(called).toBe(false);
  });

  it.each([
    [
      '이 앱의 fetch',
      { 'sec-fetch-site': 'same-origin', 'sec-fetch-mode': 'cors' },
    ],
    [
      '같은 사이트의 fetch',
      { 'sec-fetch-site': 'same-site', 'sec-fetch-mode': 'cors' },
    ],
    ['Fetch Metadata가 없는 클라이언트', {}],
  ])('%s: 그대로 전달한다', async (_name, headers) => {
    server.use(
      http.get(`${API}/api/users/me`, () => HttpResponse.json({ id: 1 })),
    );

    const response = await GET(
      bffRequest('/bff/api/users/me', { cookies: withAccess, headers }),
      ctx('users', 'me'),
    );

    expect(response.status).toBe(200);
  });

  it('Access 쿠키를 Authorization으로 바꿔 백엔드에 전달하고 응답을 그대로 돌려준다', async () => {
    let seen: Headers | undefined;
    server.use(
      http.get(`${API}/api/hospitals/H1`, ({ request }) => {
        seen = request.headers;
        return HttpResponse.json({ ykiho: 'H1' });
      }),
    );

    const response = await GET(
      bffRequest('/bff/api/hospitals/H1', { cookies: withAccess }),
      ctx('hospitals', 'H1'),
    );

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ykiho: 'H1' });
    expect(seen?.get('authorization')).toBe('Bearer a1');
    expect(seen?.has('cookie')).toBe(false);
    expect(response.headers.get('cache-control')).toBe('no-store');
  });

  it('Access 쿠키가 없으면 Authorization 없이 전달한다', async () => {
    let seen: Headers | undefined;
    server.use(
      http.get(`${API}/api/regions/sido`, ({ request }) => {
        seen = request.headers;
        return HttpResponse.json([]);
      }),
    );

    await GET(bffRequest('/bff/api/regions/sido'), ctx('regions', 'sido'));

    expect(seen?.has('authorization')).toBe(false);
  });

  it('익명 요청 헤더가 있으면 Access 쿠키가 있어도 Authorization 없이 전달한다', async () => {
    let seen: Headers | undefined;
    server.use(
      http.get(`${API}/api/hospitals/nearby`, ({ request }) => {
        seen = request.headers;
        return HttpResponse.json({ content: [] });
      }),
    );
    const request = bffRequest('/bff/api/hospitals/nearby?lat=37.57', {
      cookies: withAccess,
    });
    request.headers.set('x-mediprice-anonymous', '1');

    const response = await GET(request, ctx('hospitals', 'nearby'));

    expect(response.status).toBe(200);
    expect(seen?.has('authorization')).toBe(false);
    expect(seen?.has('x-mediprice-anonymous')).toBe(false);
  });

  it('쿼리 문자열을 그대로 전달한다', async () => {
    let seenUrl = '';
    server.use(
      http.get(`${API}/api/hospitals`, ({ request }) => {
        seenUrl = request.url;
        return HttpResponse.json({ content: [] });
      }),
    );

    await GET(
      bffRequest('/bff/api/hospitals?keyword=%EB%B3%91%EC%9B%90&size=5'),
      ctx('hospitals'),
    );

    expect(new URL(seenUrl).search).toBe('?keyword=%EB%B3%91%EC%9B%90&size=5');
  });

  it.each([
    [404, { code: 'HOSPITAL_NOT_FOUND', message: '없음', errors: [] }],
    [401, { code: 'EXPIRED_ACCESS_TOKEN', message: '만료', errors: [] }],
  ])(
    '백엔드의 %i 응답을 그대로 전달한다(재발급은 클라이언트가 판단)',
    async (status, body) => {
      server.use(
        http.get(`${API}/api/x`, () => HttpResponse.json(body, { status })),
      );

      const response = await GET(bffRequest('/bff/api/x'), ctx('x'));

      expect(response.status).toBe(status);
      expect(await response.json()).toEqual(body);
    },
  );

  it('백엔드가 내려준 Set-Cookie는 브라우저로 전달하지 않는다', async () => {
    server.use(
      http.get(`${API}/api/x`, () =>
        HttpResponse.json(
          {},
          { headers: { 'Set-Cookie': 'JSESSIONID=1; Path=/' } },
        ),
      ),
    );

    const response = await GET(bffRequest('/bff/api/x'), ctx('x'));

    expect(response.headers.getSetCookie()).toEqual([]);
  });

  it.each([
    ['application/json', 'application/json'],
    ['application/json;charset=UTF-8', 'application/json;charset=UTF-8'],
    ['application/problem+json', 'application/problem+json'],
    ['text/plain; charset=utf-8', 'text/plain; charset=utf-8'],
    ['text/html; charset=utf-8', 'application/octet-stream'],
    ['image/svg+xml', 'application/octet-stream'],
    ['application/xml', 'application/octet-stream'],
  ])(
    '백엔드 Content-Type %s는 %s로 돌려준다',
    async (upstreamType, relayedType) => {
      server.use(
        http.get(
          `${API}/api/x`,
          () =>
            new HttpResponse('{}', {
              headers: { 'Content-Type': upstreamType },
            }),
        ),
      );

      const response = await GET(bffRequest('/bff/api/x'), ctx('x'));

      expect(response.headers.get('content-type')).toBe(relayedType);
    },
  );

  it('로그인하지 않은 공개 조회는 CDN 캐시를 허용한다', async () => {
    server.use(
      http.get(`${API}/api/regions/sido`, () => HttpResponse.json([])),
    );

    const response = await GET(
      bffRequest('/bff/api/regions/sido'),
      ctx('regions', 'sido'),
    );

    expect(response.headers.get('cache-control')).toBe(
      'public, s-maxage=300, stale-while-revalidate=3600',
    );
  });

  it('로그인한 요청은 공개 조회라도 no-store다', async () => {
    server.use(
      http.get(`${API}/api/regions/sido`, () => HttpResponse.json([])),
    );

    const response = await GET(
      bffRequest('/bff/api/regions/sido', { cookies: withAccess }),
      ctx('regions', 'sido'),
    );

    expect(response.headers.get('cache-control')).toBe('no-store');
  });

  it('백엔드에 닿지 못하면 502다', async () => {
    server.use(http.get(`${API}/api/x`, () => HttpResponse.error()));

    const response = await GET(bffRequest('/bff/api/x'), ctx('x'));

    expect(response.status).toBe(502);
    expect(await response.json()).toMatchObject({
      code: 'UPSTREAM_UNAVAILABLE',
    });
  });
});

describe('Access가 만료된 회원(로그인 표시만 남음)', () => {
  const expired = { [SIGNED_IN_COOKIE]: '1' };

  function backend(path: string) {
    let calls = 0;
    server.use(
      http.all(`${API}${path}`, ({ request }) => {
        calls += 1;
        expect(request.headers.has('authorization')).toBe(false);
        return HttpResponse.json([]);
      }),
    );
    return () => calls;
  }

  it.each([
    ['AI 턴', POST, 'POST', ['ai', 'chat', 'turn']],
    ['병원 후기', GET, 'GET', ['hospitals', 'H1', 'reviews']],
  ])(
    '%s은 비회원으로 보내지 않고 401로 재발급을 거치게 한다',
    async (_name, handler, method, path) => {
      const calls = backend(`/api/${path.join('/')}`);

      const response = await handler(
        bffRequest(`/bff/api/${path.join('/')}`, {
          method,
          cookies: expired,
          body: method === 'POST' ? { input: 'a' } : undefined,
        }),
        ctx(...path),
      );

      expect(response.status).toBe(401);
      expect(response.headers.get('cache-control')).toBe('no-store');
      expect(calls()).toBe(0);
    },
  );

  it('익명 요청 헤더가 있으면 그대로 통과한다', async () => {
    const calls = backend('/api/hospitals/nearby');

    const response = await GET(
      bffRequest('/bff/api/hospitals/nearby', {
        cookies: expired,
        headers: { 'x-mediprice-anonymous': '1' },
      }),
      ctx('hospitals', 'nearby'),
    );

    expect(response.status).toBe(200);
    expect(calls()).toBe(1);
  });

  it('누구에게나 답이 같은 공개 조회는 재발급 없이 통과한다', async () => {
    const calls = backend('/api/regions/sido');

    const response = await GET(
      bffRequest('/bff/api/regions/sido', { cookies: expired }),
      ctx('regions', 'sido'),
    );

    expect(response.status).toBe(200);
    expect(calls()).toBe(1);
  });

  it('로그인 표시가 없는 비회원의 AI 턴은 그대로 통과한다', async () => {
    const calls = backend('/api/ai/chat/turn');

    const response = await POST(
      bffRequest('/bff/api/ai/chat/turn', { method: 'POST', body: {} }),
      ctx('ai', 'chat', 'turn'),
    );

    expect(response.status).toBe(200);
    expect(calls()).toBe(1);
  });
});

describe('상태를 바꾸는 메서드', () => {
  it('POST 본문과 Content-Type을 그대로 전달한다', async () => {
    let seenBody: unknown;
    let seenType: string | null = null;
    server.use(
      http.post(`${API}/api/hospitals/H1/reviews`, async ({ request }) => {
        seenType = request.headers.get('content-type');
        seenBody = await request.json();
        return HttpResponse.json({ id: 1 }, { status: 201 });
      }),
    );

    const response = await POST(
      bffRequest('/bff/api/hospitals/H1/reviews', {
        method: 'POST',
        cookies: withAccess,
        body: { rating: 5, content: '좋아요' },
      }),
      ctx('hospitals', 'H1', 'reviews'),
    );

    expect(response.status).toBe(201);
    expect(seenType).toBe('application/json');
    expect(seenBody).toEqual({ rating: 5, content: '좋아요' });
  });

  it.each([
    ['PUT', PUT],
    ['PATCH', PATCH],
    ['DELETE', DELETE],
  ])('%s도 전달한다', async (method, handler) => {
    let seenMethod = '';
    server.use(
      http.all(`${API}/api/x`, ({ request }) => {
        seenMethod = request.method;
        return new HttpResponse(null, { status: 204 });
      }),
    );

    const response = await handler(
      bffRequest('/bff/api/x', { method }),
      ctx('x'),
    );

    expect(response.status).toBe(204);
    expect(seenMethod).toBe(method);
  });

  it('다른 출처에서 온 요청은 403이고 백엔드를 부르지 않는다', async () => {
    const response = await POST(
      bffRequest('/bff/api/x', {
        method: 'POST',
        body: {},
        origin: 'https://evil.example',
      }),
      ctx('x'),
    );

    expect(response.status).toBe(403);
  });
});

describe('경로 제한', () => {
  // 라우트는 `/bff/api/` 뒤의 경로만 받는다. 백엔드의 `/api/` 밖으로 나가려는 시도는 거부한다.
  it.each([
    ['경로 이탈', ['..', 'x']],
    ['현재 경로', ['.', 'x']],
    ['이중 인코딩', ['%2e%2e', 'x']],
    ['슬래시를 품은 세그먼트', ['a/b']],
  ])('%s는 404이고 백엔드를 부르지 않는다', async (_name, path) => {
    const response = await GET(bffRequest('/bff/api/x'), ctx(...path));

    expect(response.status).toBe(404);
    expect(await response.json()).toMatchObject({ code: 'NOT_FOUND' });
  });

  it('정상 경로는 백엔드의 /api/ 아래로 전달한다', async () => {
    let pathname = '';
    server.use(
      http.get(`${API}/api/regions/sido`, ({ request }) => {
        pathname = new URL(request.url).pathname;
        return HttpResponse.json([]);
      }),
    );

    await GET(bffRequest('/bff/api/regions/sido'), ctx('regions', 'sido'));

    expect(pathname).toBe('/api/regions/sido');
  });
});
