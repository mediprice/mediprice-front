import type { QueryClient } from '@tanstack/react-query';

import { toApiError } from '@/lib/api/errors';
import { BFF_BASE } from '@/lib/api/paths';
import { sharedRefresher } from '@/lib/api/refresh';
import { getQueryClient } from '@/lib/query-client';
import { removeItem, removeItemsWithPrefix } from '@/lib/safe-storage';

import { parseOAuthCallbackHash } from './oauth';
import { markSignedOut } from './queries';

type CallbackOptions = {
  baseUrl?: string;
  clearFragment?: () => void;
  queryClient?: QueryClient;
};

function clearLocationFragment() {
  /** Next가 쓴 state를 비우면 라우터가 이 주소로 되돌려, 곧바로 이어지는 이동의 주소를 덮어쓴다. */
  window.history.replaceState(
    window.history.state,
    '',
    window.location.pathname + window.location.search,
  );
}

/** 성공·실패와 관계없이 주소창의 fragment(일회용 코드)를 먼저 지운다. */
export async function completeOAuthCallback(
  hash: string,
  {
    baseUrl = BFF_BASE,
    clearFragment = clearLocationFragment,
    queryClient = getQueryClient(),
  }: CallbackOptions = {},
): Promise<
  | { ok: true; returnTo: string | null }
  | { ok: false; code: string; returnTo: string | null }
> {
  const parsed = parseOAuthCallbackHash(hash);
  clearFragment();
  if (!parsed.ok) return parsed;
  const { returnTo } = parsed;

  let response: Response;
  try {
    response = await fetch(`${baseUrl}/session`, {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...parsed.credential,
        loginState: parsed.loginState,
      }),
    });
  } catch {
    return { ok: false, code: 'NETWORK_ERROR', returnTo };
  }
  if (!response.ok) {
    return {
      ok: false,
      code: (await toApiError(response)).code,
      returnTo,
    };
  }
  queryClient.clear();
  return { ok: true, returnTo };
}

/** conversation-store.ts·review-draft.ts의 저장소 키와 같아야 한다(session.test.ts가 확인한다). */
const CONVERSATION_STORAGE_KEY = 'mediprice:ai-conversation';
const REVIEW_DRAFT_PREFIX = 'mediprice:review-draft:';

/** 첫 화면에 zod classic이 실리지 않게 나중에 불러오고, 청크를 받지 못하면 저장소 키를 직접 지워 초안이 남지 않게 한다. */
async function clearTabDrafts() {
  try {
    const [{ conversationStore }, { clearAllReviewDrafts }] = await Promise.all(
      [
        import('@/features/ai/conversation-store'),
        import('@/features/reviews/review-draft'),
      ],
    );
    /** 저장소 키만 지우면 메모리의 대화가 다시 써 넣으므로 스토어도 비운다. */
    conversationStore.getState().discard();
    clearAllReviewDrafts();
  } catch {
    removeItem('session', CONVERSATION_STORAGE_KEY);
    removeItemsWithPrefix('session', REVIEW_DRAFT_PREFIX);
  }
}

/** 진행 중인 재발급이 끝난 뒤 보내고 그동안 새 재발급을 막아야, 재발급 응답이 지운 쿠키를 다시 심지 않는다. */
export async function signOut(
  baseUrl = BFF_BASE,
  queryClient = getQueryClient(),
) {
  await sharedRefresher(baseUrl).pausedDuring(async () => {
    try {
      await fetch(`${baseUrl}/session`, {
        method: 'DELETE',
        credentials: 'same-origin',
      });
    } catch {
      /** 서버 요청이 실패해도 이 탭의 쿼리 캐시와 초안은 비운다. */
    }
    markSignedOut(queryClient);
  });
  await clearTabDrafts();
}
