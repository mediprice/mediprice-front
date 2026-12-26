import type { NextRequest } from 'next/server';

import { cacheControlFor, isPublicGet } from '@/server/bff/cache-policy';
import { hasSignedInMark, readTokens } from '@/server/bff/cookies';
import { relayedContentType } from '@/server/bff/relay-headers';
import {
  errorResponse,
  forbidden,
  unauthenticated,
} from '@/server/bff/responses';
import {
  callBackend,
  forwardHeaders,
  isAnonymousRequest,
  isCrossSiteOrNavigation,
  isSameOrigin,
  resolveBackendUrl,
} from '@/server/bff/upstream';

const METHODS_WITHOUT_BODY = new Set(['GET', 'HEAD']);

/** Node의 fetch가 스트림 본문에 요구하는 옵션이라 TS 기본 타입에 없다. */
type StreamingInit = RequestInit & { duplex: 'half' };

/** 백엔드 응답은 상태·본문·허용한 Content-Type만 돌려주고(Set-Cookie 등 제외), 401도 가공하지 않는다. */
async function relay(
  request: NextRequest,
  context: RouteContext<'/bff/api/[...path]'>,
) {
  if (!isSameOrigin(request) || isCrossSiteOrNavigation(request.headers)) {
    return forbidden();
  }

  const { path } = await context.params;
  const backendPath = ['api', ...path];
  const url = resolveBackendUrl(backendPath, request.nextUrl.search);
  if (!url) return errorResponse(404, 'NOT_FOUND', '존재하지 않는 경로입니다.');

  const isAnonymous = isAnonymousRequest(request.headers);
  const accessToken = isAnonymous ? undefined : readTokens(request).accessToken;
  /** Access가 만료된 회원을 비회원으로 처리하지 않고 401로 재발급을 거치게 한다. 누구에게나 답이 같은 조회는 그대로 보낸다. */
  if (
    !isAnonymous &&
    !accessToken &&
    hasSignedInMark(request) &&
    !isPublicGet(request.method, url.pathname)
  ) {
    return unauthenticated();
  }
  const init: StreamingInit = {
    method: request.method,
    headers: forwardHeaders(request.headers, accessToken),
    body: METHODS_WITHOUT_BODY.has(request.method) ? undefined : request.body,
    duplex: 'half',
  };
  const upstream = await callBackend(url, init);

  const cacheControl = cacheControlFor({
    method: request.method,
    backendPath: url.pathname,
    hasSession: accessToken !== undefined,
    status: upstream.status,
  });
  const headers = new Headers({ 'Cache-Control': cacheControl });
  const contentType = relayedContentType(upstream.headers.get('content-type'));
  if (contentType) headers.set('Content-Type', contentType);
  return new Response(upstream.body, { status: upstream.status, headers });
}

export {
  relay as DELETE,
  relay as GET,
  relay as PATCH,
  relay as POST,
  relay as PUT,
};
