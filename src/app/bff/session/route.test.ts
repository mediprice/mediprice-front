import { randomUUID } from 'node:crypto';

import { http, HttpResponse } from 'msw';
import { describe, expect, it, vi } from 'vitest';

import { sessionCookieNames } from '@/server/bff/cookies';
import { bffRequest } from '@/test/request';
import { API, server } from '@/test/server';

import { DELETE, GET, POST } from './route';

const { access: ACCESS_COOKIE, refresh: REFRESH_COOKIE } = sessionCookieNames();

const tokens = { accessToken: 'a1', refreshToken: 'r1', expiresIn: 3600 };
const LOGIN_STATE = 'mp_login_state';
const state = 'Zm9vYmFyYmF6cXV4MTIzNDU2Nzg5MGFiY2RlZmdoaWpr';
const signIn = { ...tokens, loginState: state };

function setCookies(response: Response) {
  return response.headers.getSetCookie();
}

function sessionCookiesOf(response: Response) {
  return setCookies(response).filter(
    (c) =>
      c.startsWith(`${ACCESS_COOKIE}=`) || c.startsWith(`${REFRESH_COOKIE}=`),
  );
}

function expectLoginStateCleared(response: Response) {
  expect(
    setCookies(response).find((c) => c.startsWith(`${LOGIN_STATE}=`)),
  ).toMatch(/Max-Age=0/i);
}

function postSession(
  body: unknown,
  cookies: Record<string, string> = { [LOGIN_STATE]: state },
) {
  return POST(bffRequest('/bff/session', { method: 'POST', body, cookies }));
}

describe('POST /bff/session (일회용 로그인 코드)', () => {
  const codeSignIn = { code: 'c1', loginState: state };

  function exchangeReturns(resolver: Parameters<typeof http.post>[1]) {
    const backend = vi.fn(resolver);
    server.use(http.post(`${API}/api/auth/exchange`, backend));
    return backend;
  }

  it('백엔드에서 코드를 토큰으로 바꿔 httpOnly 쿠키로 설정한다', async () => {
    let received: unknown;
    exchangeReturns(async ({ request }) => {
      received = await request.json();
      return HttpResponse.json(tokens);
    });

    const response = await postSession(codeSignIn);

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ authenticated: true });
    expect(received).toEqual(codeSignIn);
    const cookies = setCookies(response);
    expect(cookies.find((c) => c.startsWith(`${ACCESS_COOKIE}=a1`))).toMatch(
      /HttpOnly/i,
    );
    expect(cookies.find((c) => c.startsWith(`${REFRESH_COOKIE}=r1`))).toMatch(
      /HttpOnly/i,
    );
    expectLoginStateCleared(response);
  });

  it('로그인 요청 확인 값이 쿠키와 다르면 백엔드를 부르지 않고 403이다', async () => {
    const backend = exchangeReturns(() => HttpResponse.json(tokens));

    const response = await postSession(codeSignIn, {
      [LOGIN_STATE]: `${state}x`,
    });

    expect(response.status).toBe(403);
    expect(await response.json()).toMatchObject({
      code: 'LOGIN_STATE_MISMATCH',
    });
    expect(backend).not.toHaveBeenCalled();
    expect(sessionCookiesOf(response)).toEqual([]);
    expectLoginStateCleared(response);
  });

  it.each([
    [
      '코드가 없거나 만료되면(401)',
      () =>
        HttpResponse.json(
          { code: 'LOGIN_CODE_INVALID', message: 'x', errors: [] },
          { status: 401 },
        ),
    ],
    [
      '비밀값이 맞지 않으면(403)',
      () => new HttpResponse(null, { status: 403 }),
    ],
  ])('%s 401이고 세션을 만들지 않는다', async (_name, resolver) => {
    exchangeReturns(resolver);

    const response = await postSession(codeSignIn);

    expect(response.status).toBe(401);
    expect(await response.json()).toMatchObject({
      code: 'LOGIN_CODE_INVALID',
    });
    expect(sessionCookiesOf(response)).toEqual([]);
    expectLoginStateCleared(response);
  });

  it.each([
    ['연결 실패', () => HttpResponse.error()],
    ['백엔드 장애', () => new HttpResponse(null, { status: 503 })],
    ['토큰 형식이 아니면', () => HttpResponse.json({ accessToken: 'a1' })],
  ])('%s 502이고 세션을 만들지 않는다', async (_name, resolver) => {
    exchangeReturns(resolver);

    const response = await postSession(codeSignIn);

    expect(response.status).toBe(502);
    expect(sessionCookiesOf(response)).toEqual([]);
    expectLoginStateCleared(response);
  });

  it.each([
    ['빈 코드', { code: '', loginState: state }],
    ['너무 긴 코드', { code: 'c'.repeat(257), loginState: state }],
    ['확인 값 누락', { code: 'c1' }],
  ])('%s이면 400이고 백엔드를 부르지 않는다', async (_name, body) => {
    const backend = exchangeReturns(() => HttpResponse.json(tokens));

    const response = await postSession(body);

    expect(response.status).toBe(400);
    expect(backend).not.toHaveBeenCalled();
  });
});

describe('POST /bff/session', () => {
  it('예전 형식: 로그인 요청 확인 값이 쿠키와 같으면 두 토큰을 httpOnly 쿠키로 설정한다', async () => {
    const response = await postSession(signIn);

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ authenticated: true });
    const cookies = setCookies(response);
    expect(cookies.find((c) => c.startsWith(`${ACCESS_COOKIE}=a1`))).toMatch(
      /HttpOnly/i,
    );
    expect(cookies.find((c) => c.startsWith(`${REFRESH_COOKIE}=r1`))).toMatch(
      /Path=\/bff\/session/,
    );
    expect(response.headers.get('cache-control')).toBe('no-store');
    expectLoginStateCleared(response);
  });

  it.each([
    ['다른 값', { [LOGIN_STATE]: `${state}x` }],
    ['쿠키 없음', {}],
  ])(
    '로그인 요청 확인 값이 쿠키와 다르면(%s) 403이고 세션을 만들지 않는다',
    async (_name, cookies) => {
      const response = await postSession(signIn, cookies);

      expect(response.status).toBe(403);
      expect(await response.json()).toMatchObject({
        code: 'LOGIN_STATE_MISMATCH',
      });
      expect(sessionCookiesOf(response)).toEqual([]);
      expectLoginStateCleared(response);
    },
  );

  it.each([
    ['빈 본문', undefined],
    ['토큰 누락', { accessToken: 'a1', loginState: state }],
    ['빈 토큰', { ...signIn, refreshToken: '' }],
    ['음수 수명', { ...signIn, expiresIn: -1 }],
    ['문자열 수명', { ...signIn, expiresIn: '3600' }],
    ['확인 값 누락', tokens],
    ['빈 확인 값', { ...tokens, loginState: '' }],
  ])('%s이면 400이고 세션 쿠키를 설정하지 않는다', async (_name, body) => {
    const response = await postSession(body);

    expect(response.status).toBe(400);
    expect(await response.json()).toMatchObject({ code: 'INVALID_INPUT' });
    expect(sessionCookiesOf(response)).toEqual([]);
    expectLoginStateCleared(response);
  });

  it('다른 출처에서 온 요청은 403이다', async () => {
    const response = await POST(
      bffRequest('/bff/session', {
        method: 'POST',
        body: signIn,
        cookies: { [LOGIN_STATE]: state },
        origin: 'https://evil.example',
      }),
    );

    expect(response.status).toBe(403);
    expect(setCookies(response)).toEqual([]);
  });
});

describe('GET /bff/session', () => {
  const user = {
    id: 1,
    email: 'user@example.com',
    name: '건강한하루',
    profileImageUrl: null,
    role: 'USER',
  };

  it('Access 쿠키가 있으면 같은 왕복에서 내 정보를 읽어 함께 돌려준다', async () => {
    let authorization: string | null = null;
    server.use(
      http.get(`${API}/api/users/me`, ({ request }) => {
        authorization = request.headers.get('authorization');
        return HttpResponse.json(user);
      }),
    );

    const response = await GET(
      bffRequest('/bff/session', {
        cookies: { [ACCESS_COOKIE]: 'a1' },
      }),
    );

    expect(await response.json()).toEqual({ authenticated: true, user });
    expect(authorization).toBe('Bearer a1');
    expect(response.headers.get('cache-control')).toBe('no-store');
    expect(setCookies(response)).toEqual([]);
  });

  it.each([
    [
      'Access가 거부되면(401)',
      () =>
        HttpResponse.json(
          { code: 'INVALID_ACCESS_TOKEN', message: 'x', errors: [] },
          { status: 401 },
        ),
    ],
    ['백엔드 장애', () => new HttpResponse(null, { status: 503 })],
    ['연결 실패', () => HttpResponse.error()],
    ['본문이 JSON이 아니면', () => new HttpResponse('oops', { status: 200 })],
  ])(
    '%s 내 정보 없이 로그인 상태로 답해 브라우저가 따로 읽는다',
    async (_name, resolver) => {
      server.use(http.get(`${API}/api/users/me`, resolver));

      const response = await GET(
        bffRequest('/bff/session', {
          cookies: { [ACCESS_COOKIE]: 'a1', [REFRESH_COOKIE]: 'r1' },
        }),
      );

      expect(response.status).toBe(200);
      expect(await response.json()).toEqual({ authenticated: true });
      expect(setCookies(response)).toEqual([]);
    },
  );

  it('쿠키가 없으면 로그아웃 상태다', async () => {
    const response = await GET(bffRequest('/bff/session'));

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ authenticated: false });
  });

  it('Refresh만 있으면 재발급하지 않고 재발급할 수 있다고만 알린다', async () => {
    const backend = vi.fn(() => HttpResponse.json({}));
    server.use(http.post(`${API}/api/auth/refresh`, backend));

    const response = await GET(
      bffRequest('/bff/session', {
        cookies: { [REFRESH_COOKIE]: randomUUID() },
      }),
    );

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      authenticated: false,
      refreshable: true,
    });
    expect(backend).not.toHaveBeenCalled();
    expect(setCookies(response)).toEqual([]);
  });

  it('다른 출처에서 와도 재발급하지 않는다', async () => {
    const backend = vi.fn(() => HttpResponse.json({}));
    server.use(http.post(`${API}/api/auth/refresh`, backend));

    const response = await GET(
      bffRequest('/bff/session', {
        cookies: { [REFRESH_COOKIE]: randomUUID() },
        origin: 'https://evil.example',
      }),
    );

    expect(await response.json()).toEqual({
      authenticated: false,
      refreshable: true,
    });
    expect(backend).not.toHaveBeenCalled();
    expect(setCookies(response)).toEqual([]);
  });
});

describe('DELETE /bff/session', () => {
  it('백엔드에 로그아웃을 알리고 쿠키를 지운다', async () => {
    let received: unknown;
    server.use(
      http.post(`${API}/api/auth/logout`, async ({ request }) => {
        received = await request.json();
        return new HttpResponse(null, { status: 204 });
      }),
    );

    const response = await DELETE(
      bffRequest('/bff/session', {
        method: 'DELETE',
        cookies: { [REFRESH_COOKIE]: 'r1' },
      }),
    );

    expect(response.status).toBe(204);
    expect(received).toEqual({ refreshToken: 'r1' });
    expect(setCookies(response)).toHaveLength(2);
    expect(setCookies(response).every((c) => /Max-Age=0/i.test(c))).toBe(true);
  });

  it('백엔드 로그아웃이 실패해도 쿠키는 지운다', async () => {
    server.use(http.post(`${API}/api/auth/logout`, () => HttpResponse.error()));

    const response = await DELETE(
      bffRequest('/bff/session', {
        method: 'DELETE',
        cookies: { [REFRESH_COOKIE]: 'r1' },
      }),
    );

    expect(response.status).toBe(204);
    expect(setCookies(response)).toHaveLength(2);
  });

  it('쿠키가 없어도 204다', async () => {
    const response = await DELETE(
      bffRequest('/bff/session', { method: 'DELETE' }),
    );

    expect(response.status).toBe(204);
  });

  it('다른 출처에서 온 요청은 403이다', async () => {
    const response = await DELETE(
      bffRequest('/bff/session', {
        method: 'DELETE',
        origin: 'https://evil.example',
      }),
    );

    expect(response.status).toBe(403);
  });
});
