import { NextRequest, NextResponse } from 'next/server';
import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  clearSessionCookies,
  hasSignedInMark,
  readTokens,
  sessionCookieNames,
  setSessionCookies,
} from './cookies';

const tokens = {
  accessToken: 'access-1',
  refreshToken: 'refresh-1',
  expiresIn: 3600,
};

afterEach(() => vi.unstubAllEnvs());

function requestWith(cookie?: string) {
  return new NextRequest('http://localhost/bff/session', {
    headers: cookie ? { cookie } : {},
  });
}

describe('sessionCookieNames', () => {
  it('운영에서는 __Secure- 접두사를 붙인다', () => {
    vi.stubEnv('NODE_ENV', 'production');

    expect(sessionCookieNames()).toEqual({
      access: '__Secure-mp_access',
      refresh: '__Secure-mp_refresh',
      signedIn: '__Secure-mp_signed_in',
    });
  });

  it('로컬 http에서는 접두사 없이 쓴다', () => {
    vi.stubEnv('NODE_ENV', 'development');

    expect(sessionCookieNames()).toEqual({
      access: 'mp_access',
      refresh: 'mp_refresh',
      signedIn: 'mp_signed_in',
    });
  });
});

describe('setSessionCookies', () => {
  it('Access 쿠키는 expiresIn 동안 /bff에서만 보낸다', () => {
    const response = NextResponse.json({});
    setSessionCookies(response, tokens);

    expect(response.cookies.get(sessionCookieNames().access)).toMatchObject({
      value: 'access-1',
      httpOnly: true,
      sameSite: 'lax',
      path: '/bff',
      maxAge: 3600,
    });
  });

  it('Refresh 쿠키는 14일 동안 /bff/session에서만 보낸다', () => {
    const response = NextResponse.json({});
    setSessionCookies(response, tokens);

    expect(response.cookies.get(sessionCookieNames().refresh)).toMatchObject({
      value: 'refresh-1',
      httpOnly: true,
      sameSite: 'lax',
      path: '/bff/session',
      maxAge: 14 * 24 * 60 * 60,
    });
  });

  it('로그인 표시는 Refresh와 같은 기간 동안 /bff 전체에 비밀 없이 보낸다', () => {
    const response = NextResponse.json({});
    setSessionCookies(response, tokens);

    expect(response.cookies.get(sessionCookieNames().signedIn)).toMatchObject({
      value: '1',
      httpOnly: true,
      sameSite: 'lax',
      path: '/bff',
      maxAge: 14 * 24 * 60 * 60,
    });
  });

  it('운영에서만 Secure를 붙인다', () => {
    vi.stubEnv('NODE_ENV', 'development');
    const dev = NextResponse.json({});
    setSessionCookies(dev, tokens);
    expect(dev.cookies.get('mp_access')?.secure).toBeFalsy();

    vi.stubEnv('NODE_ENV', 'production');
    const prod = NextResponse.json({});
    setSessionCookies(prod, tokens);
    expect(prod.cookies.get('__Secure-mp_access')?.secure).toBe(true);
    expect(prod.cookies.get('__Secure-mp_refresh')?.secure).toBe(true);
  });
});

describe('clearSessionCookies', () => {
  it('세션 쿠키를 모두 같은 Path로 즉시 만료시킨다', () => {
    const response = NextResponse.json({});
    clearSessionCookies(response);

    expect(response.cookies.get(sessionCookieNames().access)).toMatchObject({
      value: '',
      path: '/bff',
      maxAge: 0,
    });
    expect(response.cookies.get(sessionCookieNames().refresh)).toMatchObject({
      value: '',
      path: '/bff/session',
      maxAge: 0,
    });
    expect(response.cookies.get(sessionCookieNames().signedIn)).toMatchObject({
      value: '',
      path: '/bff',
      maxAge: 0,
    });
  });
});

describe('hasSignedInMark', () => {
  it('표시 쿠키가 있을 때만 true다', () => {
    const { signedIn } = sessionCookieNames();
    expect(hasSignedInMark(requestWith(`${signedIn}=1`))).toBe(true);
    expect(hasSignedInMark(requestWith())).toBe(false);
  });
});

describe('readTokens', () => {
  it('요청의 쿠키에서 토큰을 읽는다', () => {
    const { access, refresh } = sessionCookieNames();

    expect(readTokens(requestWith(`${access}=a1; ${refresh}=r1`))).toEqual({
      accessToken: 'a1',
      refreshToken: 'r1',
    });
  });

  it('없는 쿠키는 undefined다', () => {
    expect(readTokens(requestWith())).toEqual({
      accessToken: undefined,
      refreshToken: undefined,
    });
  });
});
