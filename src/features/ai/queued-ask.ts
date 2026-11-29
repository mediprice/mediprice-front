import { z } from 'zod/mini';

const STORAGE_KEY = 'mediprice:ai-queued-ask';

export type QueuedAskMode = 'send' | 'draft';
export type QueuedAsk = { text: string; mode: QueuedAskMode };

const queuedAskSchema = z.object({
  text: z.string(),
  mode: z.enum(['send', 'draft']),
});

/** 다른 화면(홈 상자·분류 화면)에서 AI 찾기로 넘길 첫 질문. send는 바로 보내고, draft는 입력창에만 채운다. 이 탭에만 둔다. */
export function queueAsk(text: string, mode: QueuedAskMode) {
  const trimmed = text.trim();
  if (!trimmed) return;
  try {
    sessionStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ text: trimmed, mode }),
    );
  } catch {}
}

/** 넘겨받은 질문을 꺼내고 지운다. 새로 고쳐도 두 번 보내지 않는다. */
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
