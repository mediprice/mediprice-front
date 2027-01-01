import type { ConsentStatus } from './consent-api';

/** 철회했거나 문서 버전이 바뀌어 재동의가 필요하면 false다. */
export function isLocationConsentActive(
  status: ConsentStatus | undefined,
): boolean {
  const location = status?.consents.find(({ type }) => type === 'LOCATION');
  return Boolean(location?.agreed && !location.reconsentRequired);
}

/** 다시 받기 전이나 받기에 실패해도 옛 동의로 위치를 읽지 않게 캐시에 바로 쓴다. */
export function withLocationWithdrawn(status: ConsentStatus): ConsentStatus {
  return {
    ...status,
    consents: status.consents.map((consent) =>
      consent.type === 'LOCATION' ? { ...consent, agreed: false } : consent,
    ),
  };
}
