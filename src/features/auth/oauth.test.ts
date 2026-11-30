import { describe, expect, it } from 'vitest';

import { loginStartHref, loginUrl, parseOAuthCallbackHash } from './oauth';

describe('loginUrl', () => {
  it('백엔드의 구글 로그인 시작 주소다', () => {
    expect(loginUrl()).toBe('http://api.test/oauth2/authorization/google');
  });

  it('이 앱의 콜백 주소와 돌아올 경로를 넘긴다', () => {
    const url = new URL(
      loginUrl({
        origin: 'http://localhost:3000',
        returnTo: '/items/A?region=seoul',
      }),
    );

    expect(url.origin + url.pathname).toBe(
      'http://api.test/oauth2/authorization/google',
    );
    expect(url.searchParams.get('redirect_uri')).toBe(
      'http://localhost:3000/oauth/callback',
    );
    expect(url.searchParams.get('return_to')).toBe('/items/A?region=seoul');
  });

  it('로그인 요청 확인 값을 login_state로 넘긴다', () => {
    const url = new URL(
      loginUrl({ origin: 'http://localhost:3000', loginState: 'state-1' }),
    );

    expect(url.searchParams.get('login_state')).toBe('state-1');
  });

  it.each([
    'https://evil.example/x',
    '//evil.example',
    '/\\evil',
    `/${'a'.repeat(512)}`,
  ])('안전하지 않은 돌아올 경로(%s)는 넘기지 않는다', (returnTo) => {
    const url = new URL(
      loginUrl({ origin: 'http://localhost:3000', returnTo }),
    );

    expect(url.searchParams.has('return_to')).toBe(false);
    expect(url.searchParams.has('redirect_uri')).toBe(true);
  });
});

describe('loginStartHref', () => {
  it('BFF의 로그인 시작 경로로 돌아올 경로를 넘긴다', () => {
    expect(loginStartHref('/items/A?region=seoul')).toBe(
      '/bff/session/login?return_to=%2Fitems%2FA%3Fregion%3Dseoul',
    );
  });

  it('안전하지 않거나 없는 경로는 넘기지 않는다', () => {
    expect(loginStartHref('//evil.example')).toBe('/bff/session/login');
    expect(loginStartHref(null)).toBe('/bff/session/login');
  });
});

describe('parseOAuthCallbackHash', () => {
  it('일회용 로그인 코드를 읽는다', () => {
    expect(
      parseOAuthCallbackHash('#code=c-1&loginState=s-1&returnTo=%2Fmy'),
    ).toEqual({
      ok: true,
      credential: { code: 'c-1' },
      loginState: 's-1',
      returnTo: '/my',
    });
  });

  it('코드에 로그인 요청 확인 값이 없으면 MISSING_LOGIN_STATE다', () => {
    expect(parseOAuthCallbackHash('#code=c-1')).toEqual({
      ok: false,
      code: 'MISSING_LOGIN_STATE',
      returnTo: null,
    });
  });

  it('# 없이도 읽는다', () => {
    expect(parseOAuthCallbackHash('code=c-1&loginState=s')).toMatchObject({
      ok: true,
    });
  });

  it('백엔드가 보낸 에러 코드를 돌려준다', () => {
    expect(parseOAuthCallbackHash('#error=OAUTH2_LOGIN_FAILED')).toEqual({
      ok: false,
      code: 'OAUTH2_LOGIN_FAILED',
      returnTo: null,
    });
  });

  it.each([
    ['빈 값', ''],
    ['# 만', '#'],
    ['빈 코드', '#code=&loginState=s'],
    [
      '예전 형식의 토큰',
      '#accessToken=a&refreshToken=r&expiresIn=60&loginState=s',
    ],
  ])('%s이면 MISSING_CODE다', (_name, hash) => {
    expect(parseOAuthCallbackHash(hash)).toEqual({
      ok: false,
      code: 'MISSING_CODE',
      returnTo: null,
    });
  });

  it('성공과 실패 모두 돌아올 경로를 읽는다', () => {
    const returnTo = encodeURIComponent('/items/A?region=seoul');

    expect(
      parseOAuthCallbackHash(`#code=c&loginState=s&returnTo=${returnTo}`),
    ).toMatchObject({ ok: true, returnTo: '/items/A?region=seoul' });
    expect(
      parseOAuthCallbackHash(`#error=access_denied&returnTo=${returnTo}`),
    ).toEqual({
      ok: false,
      code: 'access_denied',
      returnTo: '/items/A?region=seoul',
    });
  });

  it.each([
    'https%3A%2F%2Fevil.example',
    '%2F%2Fevil.example',
    '%2F%5Cevil.example',
    '%2Foauth%2Fcallback',
  ])('안전하지 않은 돌아올 경로(%s)는 버린다', (returnTo) => {
    expect(
      parseOAuthCallbackHash(`#code=c&loginState=s&returnTo=${returnTo}`),
    ).toMatchObject({ ok: true, returnTo: null });
  });
});
