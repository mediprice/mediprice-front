import { z } from 'zod/mini';

export type ReviewWriteFrom = 'hospital' | 'my';

export function reviewWriteHref(
  ykiho: string,
  options: { edit?: number; from?: ReviewWriteFrom } = {},
) {
  const params = new URLSearchParams();
  if (options.edit != null) params.set('edit', String(options.edit));
  if (options.from === 'my') params.set('from', 'my');
  const path = `/hospitals/${encodeURIComponent(ykiho)}/review` as const;
  return params.size > 0 ? (`${path}?${params.toString()}` as const) : path;
}

export function reviewClaimHref(ykiho: string, reviewId: number) {
  return `/hospitals/${encodeURIComponent(ykiho)}/review/${reviewId}/claim` as const;
}

const reviewIdSchema = z.coerce
  .number()
  .check(z.positive(), z.maximum(Number.MAX_SAFE_INTEGER));

/** 양의 정수가 아닌 값은 null로 읽고, edit 파라미터가 null이면 새 후기 작성으로 본다. */
export function parseReviewId(value: unknown): number | null {
  if (typeof value !== 'string' || !/^\d{1,16}$/.test(value)) return null;
  const result = reviewIdSchema.safeParse(value);
  return result.success ? result.data : null;
}

export function parseFromParam(value: unknown): ReviewWriteFrom {
  return value === 'my' ? 'my' : 'hospital';
}
