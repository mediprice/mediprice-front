import { type NextRequest, NextResponse } from 'next/server';

import { loginErrorUrl, loginUrl } from '@/features/auth/oauth';
import { isBackendDown } from '@/server/bff/backend-liveness';
import {
  createLoginState,
  setLoginStateCookie,
} from '@/server/bff/login-state';

/** 확인 값을 쿠키에 심어, 콜백이 이 브라우저가 시작한 로그인일 때만 세션을 만들게 한다. */
export async function GET(request: NextRequest) {
  const { origin } = request.nextUrl;
  const returnTo = request.nextUrl.searchParams.get('return_to');
  if (await isBackendDown()) {
    const failed = NextResponse.redirect(
      loginErrorUrl(origin, 'UPSTREAM_UNAVAILABLE', returnTo),
      303,
    );
    failed.headers.set('Cache-Control', 'no-store');
    return failed;
  }

  const loginState = createLoginState();
  const response = NextResponse.redirect(
    loginUrl({ origin, returnTo, loginState }),
    303,
  );
  response.headers.set('Cache-Control', 'no-store');
  setLoginStateCookie(response, loginState);
  return response;
}
