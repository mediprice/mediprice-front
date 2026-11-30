import { z } from 'zod';

import {
  readJson,
  removeItem,
  removeItemsWithPrefix,
  writeJson,
} from '@/lib/safe-storage';

const PREFIX = 'mediprice:review-draft:';

const draftSchema = z.object({
  rating: z.number().int().min(1).max(5).optional(),
  content: z.string().max(5000),
  visitedOn: z.string().max(20),
  paidAmount: z.string().max(20),
});

export type ReviewDraft = z.infer<typeof draftSchema>;

/** 새 후기는 병원마다, 고치는 후기는 후기마다 따로 둔다. */
export function reviewDraftKey(ykiho: string, reviewId?: number) {
  return reviewId != null ? `${PREFIX}${reviewId}` : `${PREFIX}new:${ykiho}`;
}

/** 이 탭에만 남는다(sessionStorage). 세션이 끝나 다시 로그인하고 돌아와도 쓰던 글을 잃지 않게 한다. */
export function readReviewDraft(key: string): ReviewDraft | null {
  return readJson('session', key, draftSchema);
}

const EMPTY_DRAFT: ReviewDraft = { content: '', visitedOn: '', paidAmount: '' };

/** 처음 연 내용(새 후기는 빈 글, 수정은 원래 후기)과 같으면 남기지 않는다. 열어만 보고 나가도 초안이 생기지 않게 한다. */
export function writeReviewDraft(
  key: string,
  draft: ReviewDraft,
  initial: ReviewDraft = EMPTY_DRAFT,
) {
  const isUnchanged =
    draft.rating === initial.rating &&
    draft.content.trim() === initial.content.trim() &&
    draft.visitedOn === initial.visitedOn &&
    draft.paidAmount === initial.paidAmount;
  if (isUnchanged) removeItem('session', key);
  else writeJson('session', key, draft);
}

export function clearReviewDraft(key: string) {
  removeItem('session', key);
}

/** 로그아웃하면 다음 사람이 보지 않게 이 탭의 초안을 모두 지운다. */
export function clearAllReviewDrafts() {
  removeItemsWithPrefix('session', PREFIX);
}
