import { readItem, removeItem, writeItem } from '@/lib/safe-storage';

const STORAGE_KEY = 'mp:returnTo';
const CALLBACK_PATH = '/oauth/callback';
const PLACEHOLDER_ORIGIN = 'http://return.invalid';
/** 백엔드 return_to 규칙과 같다. */
const MAX_LENGTH = 512;

/** 오픈 리다이렉트를 막기 위해 같은 출처의 상대 경로만 받고, 반복을 막으려고 콜백 주소는 뺀다. */
export function sanitizeReturnPath(value: unknown): string | null {
  if (typeof value !== 'string' || value.length > MAX_LENGTH) return null;
  if (!value.startsWith('/') || value.startsWith('//')) return null;
  if (/[\\\u0000-\u001f\u007f]/.test(value)) return null;

  let url: URL;
  try {
    url = new URL(value, PLACEHOLDER_ORIGIN);
  } catch {
    return null;
  }
  if (url.origin !== PLACEHOLDER_ORIGIN) return null;
  if (url.pathname === CALLBACK_PATH) return null;
  /** `/.//x`처럼 점 세그먼트를 정규화하면 `//x`(프로토콜 상대 주소)가 될 수 있다. */
  if (url.pathname.startsWith('//')) return null;
  return url.pathname + url.search;
}

/** 안전하지 않은 경로(콜백 화면에서 다시 시도할 때의 현재 경로 등)는 무시해 먼저 저장한 경로를 지킨다. */
export function saveReturnPath(path: string) {
  const safe = sanitizeReturnPath(path);
  if (safe) writeItem('session', STORAGE_KEY, safe);
}

export function readReturnPath(): string | null {
  return sanitizeReturnPath(readItem('session', STORAGE_KEY));
}

export function consumeReturnPath(): string | null {
  const value = readReturnPath();
  removeItem('session', STORAGE_KEY);
  return value;
}
