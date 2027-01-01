import { z } from 'zod/mini';

import { readJson, removeItem, writeJson } from '@/lib/safe-storage';

const STORAGE_KEY = 'mediprice:ai-queued-ask';

export type QueuedAskMode = 'send' | 'draft';
export type QueuedAsk = { text: string; mode: QueuedAskMode };

const queuedAskSchema = z.object({
  text: z.string(),
  mode: z.enum(['send', 'draft']),
});

/** send는 바로 보내고 draft는 입력창에만 채우며, 이 탭에만 둔다. 저장소를 쓸 수 없으면 AI 찾기가 빈 채로 열린다. */
export function queueAsk(text: string, mode: QueuedAskMode) {
  const trimmed = text.trim();
  if (!trimmed) return;
  writeJson('session', STORAGE_KEY, { text: trimmed, mode });
}

/** 꺼내면서 지워서 새로 고쳐도 두 번 보내지 않는다. */
export function takeQueuedAsk(): QueuedAsk | null {
  const queued = readJson('session', STORAGE_KEY, queuedAskSchema);
  removeItem('session', STORAGE_KEY);
  return queued;
}
