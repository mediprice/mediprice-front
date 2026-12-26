import { http, HttpResponse } from 'msw';
import { describe, expect, it, onTestFinished, vi } from 'vitest';
import { z } from 'zod';

import { server } from '@/test/server';

import { createApiClient } from './client';
import { ApiError, NetworkError } from './errors';
import { subscribeRequiredConsentsMissing } from './session-events';
import { createUntypedRequest } from './untyped-request';
import { unwrap } from './unwrap';

const BASE = 'http://app.test/bff';
const SIDO = `${BASE}/api/regions/sido`;
const REFRESH = `${BASE}/session/refresh`;

const sido = [{ code: '110000', name: '서울' }];
const expired = () =>
  HttpResponse.json(
    { code: 'EXPIRED_ACCESS_TOKEN', message: '만료', errors: [] },
    { status: 401 },
  );

function setup() {
  const onSessionExpired = vi.fn();
  const client = createApiClient({ baseUrl: BASE, onSessionExpired });
  return { client, onSessionExpired };
}

/** 처음 `failures`번은 401, 이후에는 성공하는 핸들러 */
function failThenSucceed(failures: number) {
  let calls = 0;
  server.use(
    http.get(SIDO, () => {
      calls += 1;
      return calls <= failures ? expired() : HttpResponse.json(sido);
    }),
  );
  return () => calls;
}

describe('401 처리', () => {
  it('재발급에 성공하면 같은 요청을 한 번 다시 보낸다', async () => {
    const calls = failThenSucceed(1);
    let refreshes = 0;
    server.use(
      http.post(REFRESH, () => {
        refreshes += 1;
        return HttpResponse.json({ authenticated: true });
      }),
    );
    const { client } = setup();

    const result = await client.GET('/api/regions/sido');

    expect(result.data).toEqual(sido);
    expect(calls()).toBe(2);
    expect(refreshes).toBe(1);
  });

  it('본문이 있는 요청도 재시도할 때 본문을 유지한다', async () => {
    const bodies: unknown[] = [];
    server.use(
      http.post(`${BASE}/api/hospitals/H1/reviews`, async ({ request }) => {
        bodies.push(await request.json());
        return bodies.length === 1
          ? expired()
          : HttpResponse.json({ id: 1 }, { status: 201 });
      }),
      http.post(REFRESH, () => HttpResponse.json({ authenticated: true })),
    );
    const { client } = setup();

    const result = await client.POST('/api/hospitals/{ykiho}/reviews', {
      params: { path: { ykiho: 'H1' } },
      body: { rating: 5, content: '좋아요' },
    });

    expect(result.response.status).toBe(201);
    expect(bodies).toEqual([
      { rating: 5, content: '좋아요' },
      { rating: 5, content: '좋아요' },
    ]);
  });

  it('동시에 만료된 요청이 여러 개여도 재발급은 한 번이다', async () => {
    let refreshes = 0;
    let authorized = false;
    server.use(
      http.get(SIDO, () => (authorized ? HttpResponse.json(sido) : expired())),
      http.post(REFRESH, async () => {
        refreshes += 1;
        await new Promise((resolve) => setTimeout(resolve, 20));
        authorized = true;
        return HttpResponse.json({ authenticated: true });
      }),
    );
    const { client } = setup();

    const results = await Promise.all([
      client.GET('/api/regions/sido'),
      client.GET('/api/regions/sido'),
      client.GET('/api/regions/sido'),
    ]);

    expect(results.map((r) => r.data)).toEqual([sido, sido, sido]);
    expect(refreshes).toBe(1);
  });

  it('서로 다른 클라이언트가 동시에 401을 받아도 재발급은 한 번이다', async () => {
    let refreshes = 0;
    let authorized = false;
    server.use(
      http.get(SIDO, () => (authorized ? HttpResponse.json(sido) : expired())),
      http.get(`${BASE}/api/extra`, () =>
        authorized ? HttpResponse.json({ ok: true }) : expired(),
      ),
      http.post(REFRESH, async () => {
        refreshes += 1;
        await new Promise((resolve) => setTimeout(resolve, 20));
        authorized = true;
        return HttpResponse.json({ authenticated: true });
      }),
    );
    const { client: first } = setup();
    const { client: second } = setup();
    const untyped = createUntypedRequest({ baseUrl: BASE });

    const [a, b, c] = await Promise.all([
      first.GET('/api/regions/sido'),
      second.GET('/api/regions/sido'),
      untyped.json('/api/extra', z.object({ ok: z.boolean() })),
    ]);

    expect([a.data, b.data, c]).toEqual([sido, sido, { ok: true }]);
    expect(refreshes).toBe(1);
  });

  it('재시도도 401이면 더 반복하지 않고 그 응답을 돌려준다', async () => {
    const calls = failThenSucceed(Number.POSITIVE_INFINITY);
    let refreshes = 0;
    server.use(
      http.post(REFRESH, () => {
        refreshes += 1;
        return HttpResponse.json({ authenticated: true });
      }),
    );
    const { client } = setup();

    const result = await client.GET('/api/regions/sido');

    expect(result.response.status).toBe(401);
    expect(calls()).toBe(2);
    expect(refreshes).toBe(1);
  });

  it('재발급이 거부되면 세션 만료를 알리고 원래 401을 돌려준다', async () => {
    failThenSucceed(Number.POSITIVE_INFINITY);
    server.use(
      http.post(REFRESH, () => new HttpResponse(null, { status: 401 })),
    );
    const { client, onSessionExpired } = setup();

    const result = await client.GET('/api/regions/sido');

    expect(result.response.status).toBe(401);
    expect(onSessionExpired).toHaveBeenCalledOnce();
  });

  it('재발급이 장애(502)면 세션 만료로 보지 않는다', async () => {
    failThenSucceed(Number.POSITIVE_INFINITY);
    server.use(
      http.post(REFRESH, () => new HttpResponse(null, { status: 502 })),
    );
    const { client, onSessionExpired } = setup();

    const result = await client.GET('/api/regions/sido');

    expect(result.response.status).toBe(401);
    expect(onSessionExpired).not.toHaveBeenCalled();
  });

  it.each([
    ['거부', 401],
    ['장애', 502],
  ])(
    '재발급이 %s돼도 공개 조회는 로그인 없이 한 번 더 읽어 보여 준다',
    async (_name, status) => {
      const anonymous: (string | null)[] = [];
      server.use(
        http.get(SIDO, ({ request }) => {
          const mark = request.headers.get('x-mediprice-anonymous');
          anonymous.push(mark);
          return mark ? HttpResponse.json(sido) : expired();
        }),
        http.post(REFRESH, () => new HttpResponse(null, { status })),
      );
      const { client } = setup();

      const result = await client.GET('/api/regions/sido');

      expect(result.data).toEqual(sido);
      expect(anonymous).toEqual([null, '1']);
    },
  );

  it('재발급이 거부된 쓰기 요청은 비회원으로 다시 보내지 않는다', async () => {
    let calls = 0;
    server.use(
      http.post(`${BASE}/api/ai/chat/turn`, () => {
        calls += 1;
        return expired();
      }),
      http.post(REFRESH, () => new HttpResponse(null, { status: 401 })),
    );
    const untyped = createUntypedRequest({ baseUrl: BASE });

    await expect(
      untyped.json('/api/ai/chat/turn', z.object({}), {
        method: 'POST',
        body: '{}',
      }),
    ).rejects.toMatchObject({ status: 401 });
    expect(calls).toBe(1);
  });

  it('음성(Blob) 본문도 재발급 뒤 그대로 다시 보낸다', async () => {
    const audio = new Uint8Array(200_000).map((_, index) => index % 251);
    const received: { type: string | null; bytes: Uint8Array }[] = [];
    server.use(
      http.post(`${BASE}/api/ai/speech/transcribe`, async ({ request }) => {
        received.push({
          type: request.headers.get('content-type'),
          bytes: new Uint8Array(await request.arrayBuffer()),
        });
        return received.length === 1
          ? expired()
          : HttpResponse.json({ text: '허리' });
      }),
      http.post(REFRESH, () => HttpResponse.json({ authenticated: true })),
    );
    const untyped = createUntypedRequest({ baseUrl: BASE });

    await untyped.json(
      '/api/ai/speech/transcribe',
      z.object({ text: z.string() }),
      {
        method: 'POST',
        headers: { 'Content-Type': 'audio/webm' },
        body: new Blob([audio], { type: 'audio/webm' }),
      },
    );

    expect(received).toHaveLength(2);
    expect(received[1]).toEqual({ type: 'audio/webm', bytes: audio });
  });

  it('세션 요청의 401은 재발급을 시도하지 않는다', async () => {
    let refreshes = 0;
    server.use(
      http.post(REFRESH, () => {
        refreshes += 1;
        return new HttpResponse(null, { status: 401 });
      }),
      http.get(
        `${BASE}/session`,
        () => new HttpResponse(null, { status: 401 }),
      ),
    );
    const { onSessionExpired } = setup();
    const { createApiFetch } = await import('./client');
    const apiFetch = createApiFetch({ baseUrl: BASE, onSessionExpired });

    const response = await apiFetch(new Request(`${BASE}/session`));

    expect(response.status).toBe(401);
    expect(refreshes).toBe(0);
  });

  it('401이 아닌 오류는 재발급 없이 그대로 돌려준다', async () => {
    server.use(
      http.get(SIDO, () =>
        HttpResponse.json(
          { code: 'SIDO_NOT_FOUND', message: '없음', errors: [] },
          { status: 404 },
        ),
      ),
    );
    const { client } = setup();

    const result = await client.GET('/api/regions/sido');

    expect(result.response.status).toBe(404);
  });
});

describe('필수 동의 누락(403)', () => {
  const REVIEWS = `${BASE}/api/hospitals/H1/reviews`;

  function listen() {
    const listener = vi.fn();
    onTestFinished(subscribeRequiredConsentsMissing(listener));
    return listener;
  }

  function postReview(client: ReturnType<typeof setup>['client']) {
    return client.POST('/api/hospitals/{ykiho}/reviews', {
      params: { path: { ykiho: 'H1' } },
      body: { rating: 5, content: '좋아요' },
    });
  }

  it('쓰기 요청이 REQUIRED_CONSENTS_MISSING으로 거부되면 알리고, 응답 본문은 그대로 읽힌다', async () => {
    server.use(
      http.post(REVIEWS, () =>
        HttpResponse.json(
          {
            code: 'REQUIRED_CONSENTS_MISSING',
            message: '동의 필요',
            errors: [],
          },
          { status: 403 },
        ),
      ),
    );
    const listener = listen();
    const { client } = setup();

    await expect(unwrap(postReview(client))).rejects.toMatchObject({
      status: 403,
      code: 'REQUIRED_CONSENTS_MISSING',
    });
    expect(listener).toHaveBeenCalledOnce();
  });

  it('다른 403은 알리지 않는다', async () => {
    server.use(
      http.post(REVIEWS, () =>
        HttpResponse.json(
          { code: 'ACCESS_DENIED', message: '거부', errors: [] },
          { status: 403 },
        ),
      ),
    );
    const listener = listen();
    const { client } = setup();

    const result = await postReview(client);

    expect(result.response.status).toBe(403);
    expect(listener).not.toHaveBeenCalled();
  });
});

describe('unwrap', () => {
  it('성공하면 데이터를 돌려준다', async () => {
    server.use(http.get(SIDO, () => HttpResponse.json(sido)));
    const { client } = setup();

    expect(await unwrap(client.GET('/api/regions/sido'))).toEqual(sido);
  });

  it('실패 응답은 ApiError로 던진다', async () => {
    server.use(
      http.get(SIDO, () =>
        HttpResponse.json(
          { code: 'SIDO_NOT_FOUND', message: '없음', errors: [] },
          { status: 404 },
        ),
      ),
    );
    const { client } = setup();

    await expect(unwrap(client.GET('/api/regions/sido'))).rejects.toMatchObject(
      {
        name: 'ApiError',
        status: 404,
        code: 'SIDO_NOT_FOUND',
      },
    );
    await expect(
      unwrap(client.GET('/api/regions/sido')),
    ).rejects.toBeInstanceOf(ApiError);
  });

  it('본문 없는 실패 응답도 ApiError로 던진다', async () => {
    server.use(
      http.get(
        SIDO,
        () =>
          new HttpResponse(null, {
            status: 502,
            headers: { 'content-length': '0' },
          }),
      ),
    );
    const { client } = setup();

    await expect(unwrap(client.GET('/api/regions/sido'))).rejects.toMatchObject(
      { name: 'ApiError', status: 502, code: 'UNKNOWN' },
    );
  });

  it('연결 실패는 NetworkError로 던진다', async () => {
    server.use(http.get(SIDO, () => HttpResponse.error()));
    const { client } = setup();

    await expect(
      unwrap(client.GET('/api/regions/sido')),
    ).rejects.toBeInstanceOf(NetworkError);
  });
});
