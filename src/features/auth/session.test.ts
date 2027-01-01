import { QueryClient } from '@tanstack/react-query';
import { http, HttpResponse } from 'msw';
import { describe, expect, it, vi } from 'vitest';

import { sharedRefresher } from '@/lib/api/refresh';
import { server } from '@/test/server';

const storage = vi.hoisted(() => {
  const values = new Map<string, string>();
  const fake = {
    get length() {
      return values.size;
    },
    key: (index: number) => [...values.keys()][index] ?? null,
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => void values.set(key, value),
    removeItem: (key: string) => void values.delete(key),
    clear: () => values.clear(),
  };
  Object.defineProperty(globalThis, 'sessionStorage', {
    value: fake,
    configurable: true,
  });
  Object.defineProperty(globalThis, 'window', {
    value: { sessionStorage: fake },
    configurable: true,
  });
  return fake;
});

const { CONVERSATION_STORAGE_KEY, conversationStore, restoreConversation } =
  await import('@/features/ai/conversation-store');
const { reviewDraftKey, writeReviewDraft } =
  await import('@/features/reviews/review-draft');
const { sessionKeys } = await import('./queries');
const { completeOAuthCallback, signOut } = await import('./session');

const BASE = 'http://app.test/bff';
const hash = '#code=c1&loginState=s1';

describe('completeOAuthCallback', () => {
  it('로그인 코드를 BFF에 한 번 넘기고 주소창의 fragment를 지운다', async () => {
    let received: unknown;
    server.use(
      http.post(`${BASE}/session`, async ({ request }) => {
        received = await request.json();
        return HttpResponse.json({ authenticated: true });
      }),
    );
    const clearFragment = vi.fn();

    const result = await completeOAuthCallback(hash, {
      baseUrl: BASE,
      clearFragment,
    });

    expect(result).toEqual({ ok: true, returnTo: null });
    expect(received).toEqual({
      code: 'c1',
      loginState: 's1',
    });
    expect(clearFragment).toHaveBeenCalledOnce();
  });

  it('일회용 로그인 코드와 확인 값을 BFF에 넘긴다', async () => {
    let received: unknown;
    server.use(
      http.post(`${BASE}/session`, async ({ request }) => {
        received = await request.json();
        return HttpResponse.json({ authenticated: true });
      }),
    );

    const result = await completeOAuthCallback('#code=c1&loginState=s1', {
      baseUrl: BASE,
      clearFragment: vi.fn(),
    });

    expect(result).toEqual({ ok: true, returnTo: null });
    expect(received).toEqual({ code: 'c1', loginState: 's1' });
  });

  it('요청이 실패해도 fragment는 지운다', async () => {
    server.use(http.post(`${BASE}/session`, () => HttpResponse.error()));
    const clearFragment = vi.fn();

    const result = await completeOAuthCallback(hash, {
      baseUrl: BASE,
      clearFragment,
    });

    expect(result).toEqual({
      ok: false,
      code: 'NETWORK_ERROR',
      returnTo: null,
    });
    expect(clearFragment).toHaveBeenCalledOnce();
  });

  it('BFF가 거부하면 그 코드를 돌려준다', async () => {
    server.use(
      http.post(`${BASE}/session`, () =>
        HttpResponse.json(
          { code: 'INVALID_INPUT', message: 'x', errors: [] },
          { status: 400 },
        ),
      ),
    );

    const result = await completeOAuthCallback(hash, {
      baseUrl: BASE,
      clearFragment: vi.fn(),
    });

    expect(result).toEqual({
      ok: false,
      code: 'INVALID_INPUT',
      returnTo: null,
    });
  });

  it('백엔드 로그인 실패는 BFF를 부르지 않고 코드를 돌려준다', async () => {
    const clearFragment = vi.fn();

    const result = await completeOAuthCallback('#error=OAUTH2_LOGIN_FAILED', {
      baseUrl: BASE,
      clearFragment,
    });

    expect(result).toEqual({
      ok: false,
      code: 'OAUTH2_LOGIN_FAILED',
      returnTo: null,
    });
    expect(clearFragment).toHaveBeenCalledOnce();
  });
});

describe('로그인 상태 전환 시 쿼리 캐시', () => {
  function cachedClient() {
    const queryClient = new QueryClient();
    queryClient.setQueryData(['hospitals', 'detail', 'H1'], { mine: false });
    return queryClient;
  }

  it('로그인에 성공하면 비로그인 때 받은 캐시를 비운다', async () => {
    server.use(
      http.post(`${BASE}/session`, () =>
        HttpResponse.json({ authenticated: true }),
      ),
    );
    const queryClient = cachedClient();

    await completeOAuthCallback(hash, {
      baseUrl: BASE,
      clearFragment: vi.fn(),
      queryClient,
    });

    expect(
      queryClient.getQueryData(['hospitals', 'detail', 'H1']),
    ).toBeUndefined();
  });

  it('로그인에 실패하면 캐시를 그대로 둔다', async () => {
    server.use(http.post(`${BASE}/session`, () => HttpResponse.error()));
    const queryClient = cachedClient();

    await completeOAuthCallback(hash, {
      baseUrl: BASE,
      clearFragment: vi.fn(),
      queryClient,
    });

    expect(
      queryClient.getQueryData(['hospitals', 'detail', 'H1']),
    ).toBeDefined();
  });

  it('로그아웃하면 서버 요청이 실패해도 캐시를 비운다', async () => {
    server.use(http.delete(`${BASE}/session`, () => HttpResponse.error()));
    const queryClient = cachedClient();

    await signOut(BASE, queryClient);

    expect(
      queryClient.getQueryData(['hospitals', 'detail', 'H1']),
    ).toBeUndefined();
    expect(queryClient.getQueryData(sessionKeys.current())).toBeNull();
  });
});

describe('signOut', () => {
  it('로그아웃 중에 시작된 재발급은 네트워크 요청을 보내지 않는다', async () => {
    let refreshes = 0;
    let duringSignOut: Promise<string> | undefined;
    server.use(
      http.post(`${BASE}/session/refresh`, () => {
        refreshes += 1;
        return HttpResponse.json({ authenticated: true });
      }),
      http.delete(`${BASE}/session`, async () => {
        duringSignOut = sharedRefresher(BASE)();
        await new Promise((resolve) => setTimeout(resolve, 20));
        return new HttpResponse(null, { status: 204 });
      }),
    );

    await signOut(BASE);

    expect(await duringSignOut).toBe('unavailable');
    expect(refreshes).toBe(0);
  });

  it('진행 중인 재발급이 끝난 뒤에 로그아웃을 보내 새 쿠키가 되살아나지 않게 한다', async () => {
    const events: string[] = [];
    server.use(
      http.post(`${BASE}/session/refresh`, async () => {
        await new Promise((resolve) => setTimeout(resolve, 30));
        events.push('refresh');
        return HttpResponse.json({ authenticated: true });
      }),
      http.delete(`${BASE}/session`, () => {
        events.push('delete');
        return new HttpResponse(null, { status: 204 });
      }),
    );

    const refreshing = sharedRefresher(BASE)();
    await signOut(BASE);
    await refreshing;

    expect(events).toEqual(['refresh', 'delete']);
  });

  it('BFF에 로그아웃을 요청한다', async () => {
    let called = false;
    server.use(
      http.delete(`${BASE}/session`, () => {
        called = true;
        return new HttpResponse(null, { status: 204 });
      }),
    );

    await signOut(BASE);

    expect(called).toBe(true);
  });

  it('요청이 실패해도 예외를 던지지 않는다', async () => {
    server.use(http.delete(`${BASE}/session`, () => HttpResponse.error()));

    await expect(signOut(BASE)).resolves.toBeUndefined();
  });
});

describe('로그아웃하면 이 탭에 남은 회원의 글을 지운다', () => {
  it('AI 대화와 내 상황을 지우고 저장소에도 남기지 않는다', async () => {
    storage.clear();
    storage.setItem(
      CONVERSATION_STORAGE_KEY,
      JSON.stringify({
        version: 1,
        state: {
          messages: [{ id: 'm1', role: 'user', text: '허리가 아파요' }],
          serverState: null,
          status: 'idle',
          pendingInput: null,
          requestId: null,
          failure: null,
          hasEmergency: false,
          remainingTurns: 5,
          dailyScope: 'member',
          context: { location: null, ageBand: '30s', allergies: '페니실린' },
          needsLocation: false,
        },
      }),
    );
    await restoreConversation();
    expect(conversationStore.getState().messages).toHaveLength(1);

    await signOut(BASE, new QueryClient());

    expect(conversationStore.getState().messages).toEqual([]);
    expect(conversationStore.getState().context.allergies).toBe('');
    const saved = storage.getItem(CONVERSATION_STORAGE_KEY) ?? '';
    expect(saved).not.toContain('허리가 아파요');
    expect(saved).not.toContain('페니실린');
  });

  it('쓰던 후기 초안을 모두 지운다', async () => {
    storage.clear();
    const draft = { content: '친절했어요', visitedOn: '', paidAmount: '' };
    writeReviewDraft(reviewDraftKey('Y1'), draft);
    writeReviewDraft(reviewDraftKey('Y2', 7), draft);
    storage.setItem('mediprice:other', 'keep');

    await signOut(BASE, new QueryClient());

    expect(storage.getItem(reviewDraftKey('Y1'))).toBeNull();
    expect(storage.getItem(reviewDraftKey('Y2', 7))).toBeNull();
    expect(storage.getItem('mediprice:other')).toBe('keep');
  });

  it('초안 모듈을 불러오지 못해도 저장소의 대화와 초안을 지운다', async () => {
    storage.clear();
    storage.setItem(CONVERSATION_STORAGE_KEY, '{"state":{}}');
    storage.setItem(reviewDraftKey('Y1'), '{"content":"친절했어요"}');
    storage.setItem('mediprice:other', 'keep');
    vi.resetModules();
    vi.doMock('@/features/reviews/review-draft', () => {
      throw new Error('chunk load failed');
    });
    const fresh = await import('./session');

    await fresh.signOut(BASE, new QueryClient());
    vi.doUnmock('@/features/reviews/review-draft');

    expect(storage.getItem(CONVERSATION_STORAGE_KEY)).toBeNull();
    expect(storage.getItem(reviewDraftKey('Y1'))).toBeNull();
    expect(storage.getItem('mediprice:other')).toBe('keep');
  });
});
