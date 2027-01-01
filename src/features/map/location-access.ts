import type { SessionStatus } from '@/features/auth/use-session';
import type { LocationPermission } from '@/features/map/geolocation';

export type LocationAccess = 'signedOut' | 'needsConsent' | 'ready';

export type ConsentQueryState = {
  isPending: boolean;
  isFetching: boolean;
  isStale: boolean;
  isError: boolean;
  isConsentActive: boolean;
};

/** 모르거나 오래된 값을 다시 받는 중이면 null이고, 받기에 실패하면 동의 없음으로 닫는다. */
export function resolveLocationAccess(input: {
  session: SessionStatus;
  consent: ConsentQueryState;
}): LocationAccess | null {
  const { session, consent } = input;
  if (session === 'pending') return null;
  if (session !== 'authenticated') return 'signedOut';
  if (consent.isPending || (consent.isFetching && consent.isStale)) return null;
  if (consent.isError) return 'needsConsent';
  return consent.isConsentActive ? 'ready' : 'needsConsent';
}

/** 사용자 조작 없이 위치를 읽어도 되는 때는 준비됐고 권한이 이미 허용됐을 때뿐이다. */
export function shouldLocateOnEntry(input: {
  access: LocationAccess;
  permission: LocationPermission;
}): boolean {
  return input.access === 'ready' && input.permission === 'granted';
}

/** denied는 권한을 바꾸는 방법을, fallback은 "내 위치 사용"을 안내한다. */
export type EntryStep = 'wait' | 'locate' | 'fallback' | 'denied';

/** 권한이 허용됐는데 access를 아직 모르면 기다려, 지역 중심을 먼저 조회했다가 다시 찾지 않게 한다. */
export function locationEntryStep(input: {
  access: LocationAccess | null;
  permission: LocationPermission;
}): EntryStep {
  const { access, permission } = input;
  if (permission === 'checking') return 'wait';
  if (permission === 'denied') return 'denied';
  if (permission !== 'granted') return 'fallback';
  if (access === null) return 'wait';
  return shouldLocateOnEntry({ access, permission }) ? 'locate' : 'fallback';
}
