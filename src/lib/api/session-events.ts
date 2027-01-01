const listeners = new Set<() => void>();

/** 세션이 끝나면(Refresh까지 거부됨) 알리고, 화면 이동·캐시 정리는 구독한 쪽이 한다. @public */
export function subscribeSessionExpired(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function emitSessionExpired() {
  for (const listener of listeners) listener();
}

const consentListeners = new Set<() => void>();

/** 필수 동의가 없어 쓰기 요청이 거부되면(403) 알리고, 동의 화면 이동은 구독한 쪽이 한다. */
export function subscribeRequiredConsentsMissing(listener: () => void) {
  consentListeners.add(listener);
  return () => {
    consentListeners.delete(listener);
  };
}

export function emitRequiredConsentsMissing() {
  for (const listener of consentListeners) listener();
}
