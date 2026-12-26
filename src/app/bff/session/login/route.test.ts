import { http, HttpResponse } from 'msw';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { parseOAuthCallbackHash } from '@/features/auth/oauth';
import { bffRequest } from '@/test/request';
import { API, server } from '@/test/server';

import { GET } from './route';

const LIVENESS = `${API}/actuator/health/liveness`;

beforeEach(() =>
  server.use(http.get(LIVENESS, () => HttpResponse.json({ status: 'UP' }))),
);
afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

function loginStateCookieOf(response: Response) {
  return response.headers
    .getSetCookie()
    .find((c) => c.startsWith('mp_login_state='));
}

describe('GET /bff/session/login', () => {
  it('로그인 요청 확인 값을 쿠키에 심고 같은 값을 백엔드 로그인 주소에 넘긴다', async () => {
    const response = await GET(
      bffRequest('/bff/session/login?return_to=%2Fitems%2FA%3Fregion%3Dseoul'),
    );

    expect(response.status).toBe(303);
    expect(response.headers.get('cache-control')).toBe('no-store');
    const location = new URL(response.headers.get('location') ?? '');
    expect(location.origin + location.pathname).toBe(
      'http://api.test/oauth2/authorization/google',
    );
    expect(location.searchParams.get('redirect_uri')).toBe(
      'http://localhost:3000/oauth/callback',
    );
    expect(location.searchParams.get('return_to')).toBe(
      '/items/A?region=seoul',
    );

    const state = location.searchParams.get('login_state') ?? '';
    expect(state).toMatch(/^[A-Za-z0-9_-]{43}$/);
    const cookie = loginStateCookieOf(response);
    expect(cookie).toContain(`mp_login_state=${state}`);
    expect(cookie).toMatch(/HttpOnly/i);
    expect(cookie).toMatch(/SameSite=lax/i);
    expect(cookie).toMatch(/Path=\/bff(;|$)/);
    expect(cookie).toMatch(/Max-Age=600/);
  });

  it('요청마다 다른 값을 만든다', async () => {
    const stateOf = (response: Response) =>
      new URL(response.headers.get('location') ?? '').searchParams.get(
        'login_state',
      );

    expect(stateOf(await GET(bffRequest('/bff/session/login')))).not.toBe(
      stateOf(await GET(bffRequest('/bff/session/login'))),
    );
  });

  it('안전하지 않은 돌아올 경로는 넘기지 않는다', async () => {
    const response = await GET(
      bffRequest('/bff/session/login?return_to=%2F%2Fevil.example'),
    );

    const location = new URL(response.headers.get('location') ?? '');
    expect(location.searchParams.has('return_to')).toBe(false);
  });

  it('운영에서는 Secure 쿠키다', async () => {
    vi.stubEnv('NODE_ENV', 'production');

    expect(
      loginStateCookieOf(await GET(bffRequest('/bff/session/login'))),
    ).toMatch(/Secure/i);
  });

  it.each([
    ['연결 실패', () => HttpResponse.error()],
    ['502', () => new HttpResponse(null, { status: 502 })],
  ])(
    '백엔드가 %s면 앱의 로그인 오류 화면으로 보낸다',
    async (_name, resolver) => {
      server.use(http.get(LIVENESS, resolver));

      const response = await GET(
        bffRequest('/bff/session/login?return_to=%2Fmy'),
      );

      expect(response.status).toBe(303);
      expect(response.headers.get('cache-control')).toBe('no-store');
      expect(loginStateCookieOf(response)).toBeUndefined();
      const location = new URL(response.headers.get('location') ?? '');
      expect(location.origin + location.pathname).toBe(
        'http://localhost:3000/oauth/callback',
      );
      expect(parseOAuthCallbackHash(location.hash)).toEqual({
        ok: false,
        code: 'UPSTREAM_UNAVAILABLE',
        returnTo: '/my',
      });
    },
  );

  it.each([
    [
      '제한 시간을 넘기면',
      () => Promise.reject(new DOMException('slow', 'TimeoutError')),
    ],
    [
      '속도 제한(429)이면',
      () => Promise.resolve(new Response(null, { status: 429 })),
    ],
  ])('상태 확인이 %s 로그인을 그대로 진행한다', async (_name, result) => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(result);

    const response = await GET(bffRequest('/bff/session/login'));

    expect(response.headers.get('location')).toMatch(
      /^http:\/\/api\.test\/oauth2\/authorization\/google/,
    );
  });
});
