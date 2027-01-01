import { z } from 'zod/mini';

const STORAGE_KEY = 'mediprice:ai-queued-ask';

export type QueuedAskMode = 'send' | 'draft';
export type QueuedAsk = { text: string; mode: QueuedAskMode };

const queuedAskSchema = z.object({
  text: z.string(),
  mode: z.enum(['send', 'draft']),
});

/** send는 바로 보내고 draft는 입력창에만 채우며, 이 탭에만 둔다. */
export function queueAsk(text: string, mode: QueuedAskMode) {
  const trimmed = text.trim();
  if (!trimmed) return;
  try {
    sessionStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ text: trimmed, mode }),
    );
  } catch {
    /** 저장소를 쓸 수 없으면 질문을 넘기지 않고 AI 찾기를 빈 채로 연다. */
  }
}

/** 꺼내면서 지워서 새로 고쳐도 두 번 보내지 않는다. */
export function takeQueuedAsk(): QueuedAsk | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    sessionStorage.removeItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = queuedAskSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}
