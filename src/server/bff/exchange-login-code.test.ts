import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';

import { API, server } from '@/test/server';

import { exchangeLoginCode } from './exchange-login-code';

const SECRET = 'bff-shared-secret-1234';

describe('exchangeLoginCode', () => {
  it('BFF 비밀값을 붙여 코드를 토큰으로 바꾼다', async () => {
    let secret: string | null = null;
    server.use(
      http.post(`${API}/api/auth/exchange`, ({ request }) => {
        secret = request.headers.get('x-mediprice-bff-secret');
        return HttpResponse.json({
          accessToken: 'a1',
          refreshToken: 'r1',
          expiresIn: 3600,
        });
      }),
    );

    const result = await exchangeLoginCode(
      { code: 'c1', loginState: 's1' },
      new Headers(),
      SECRET,
    );

    expect(result).toEqual({
      status: 'ok',
      tokens: { accessToken: 'a1', refreshToken: 'r1', expiresIn: 3600 },
    });
    expect(secret).toBe(SECRET);
  });
});
