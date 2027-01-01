import { z } from 'zod/mini';

import { readJson, removeItem, writeJson } from '@/lib/safe-storage';

const KEY = 'mediprice:pending-location';
/** 로그인 창을 닫고 한참 뒤 돌아왔을 때 위치를 잘못 읽지 않게, 짧은 시간 안에 돌아왔을 때만 이어서 한다. */
const MAX_AGE_MS = 15 * 60 * 1000;

const pendingSchema = z.object({
  path: z.string().check(z.startsWith('/'), z.maxLength(2000)),
  savedAt: z.number(),
});

/** 로그인하지 않은 채 현재 위치를 누르면 로그인 뒤 같은 화면에서 이어 하려고 남긴다(이 탭에만). */
export function savePendingLocation(path: string, now = Date.now()) {
  writeJson('session', KEY, { path, savedAt: now });
}

/** 꺼내는 즉시 지워서 한 번만 쓴다. */
export function takePendingLocation(currentPath: string, now = Date.now()) {
  const pending = readJson('session', KEY, pendingSchema);
  removeItem('session', KEY);
  return (
    pending !== null &&
    pending.path === currentPath &&
    now - pending.savedAt <= MAX_AGE_MS
  );
}
