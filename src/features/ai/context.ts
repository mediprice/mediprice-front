import { coarsenLatLng, type LatLng } from '@/features/map/map-geo';
import type { MedicalProfile } from '@/features/medical-profile/api';

export const AGE_BANDS = [
  '10s',
  '20s',
  '30s',
  '40s',
  '50s',
  '60s',
  '70plus',
  'none',
] as const;
export type AgeBand = (typeof AGE_BANDS)[number];

/** AI 찾기 "내 상황" 판의 값. 이 대화에만 쓰고, 새 대화를 시작하면 지운다. */
export type SituationContext = {
  /** ip: 접속 주소로 어림한 위치. 기기 위치가 아니라서 위치 동의·이용 기록 대상이 아니다. */
  location: (LatLng & { label: string; source: 'device' | 'ip' }) | null;
  ageBand: AgeBand | null;
  allergies: string;
};

export const EMPTY_SITUATION: SituationContext = {
  location: null,
  ageBand: null,
  allergies: '',
};

/** 백엔드 AiTurnContext.profile 최대 길이. */
const PROFILE_MAX = 200;

/** AI 서버로 보내는 요약 문구. 화면 문구가 아니라 언어 모델이 읽는 값이다. */

const AGE_TEXT: Record<Exclude<AgeBand, 'none'>, string> = {
  // eslint-disable-next-line no-restricted-syntax -- 언어 모델에 보내는 요약 표기
  '10s': '10대',
  // eslint-disable-next-line no-restricted-syntax -- 언어 모델에 보내는 요약 표기
  '20s': '20대',
  // eslint-disable-next-line no-restricted-syntax -- 언어 모델에 보내는 요약 표기
  '30s': '30대',
  // eslint-disable-next-line no-restricted-syntax -- 언어 모델에 보내는 요약 표기
  '40s': '40대',
  // eslint-disable-next-line no-restricted-syntax -- 언어 모델에 보내는 요약 표기
  '50s': '50대',
  // eslint-disable-next-line no-restricted-syntax -- 언어 모델에 보내는 요약 표기
  '60s': '60대',
  // eslint-disable-next-line no-restricted-syntax -- 언어 모델에 보내는 요약 표기
  '70plus': '70대 이상',
};
// eslint-disable-next-line no-restricted-syntax -- 언어 모델에 보내는 요약 표기
const ALLERGY_PREFIX = '알레르기: ';

/** 출생 연도로 나이대를 고른다(만 나이를 따지지 않고 올해 기준). 없거나 미래면 null. */
export function ageBandFromBirthYear(
  birthYear: number | null,
  now: Date,
): AgeBand | null {
  if (birthYear === null) return null;
  const age = now.getFullYear() - birthYear;
  if (age < 0) return null;
  if (age >= 70) return '70plus';
  const decades = ['10s', '20s', '30s', '40s', '50s', '60s'] as const;
  return decades[Math.max(0, Math.floor(age / 10) - 1)] ?? '10s';
}

/** 나이대와 알레르기를 언어 모델에 보낼 한 줄로 요약한다. 둘 다 비면 null(보내지 않음). */
export function summarizeProfile(
  context: Pick<SituationContext, 'ageBand' | 'allergies'>,
): string | null {
  const age =
    context.ageBand && context.ageBand !== 'none'
      ? AGE_TEXT[context.ageBand]
      : null;
  const allergies = context.allergies.trim();
  const parts = [
    age,
    allergies ? `${ALLERGY_PREFIX}${allergies}` : null,
  ].filter((part): part is string => part !== null);
  return parts.length > 0 ? parts.join(', ').slice(0, PROFILE_MAX) : null;
}

/** 턴 요청에 실을 context. 위치는 약 1km 격자로 흐린다. 실을 값이 없으면 undefined(키를 빼고 보낸다). */
export function toTurnContext(
  context: SituationContext,
): { location?: LatLng & { label: string }; profile?: string } | undefined {
  const profile = summarizeProfile(context);
  const location = context.location && {
    ...coarsenLatLng(context.location),
    label: context.location.label,
  };
  if (!profile && !location) return undefined;
  return {
    ...(location && { location }),
    ...(profile && { profile }),
  };
}

export type ProfileLoadState = 'none' | 'needsReconsent' | 'empty' | 'ready';

/** "내 프로필에서 불러오기"를 쓸 수 있는지. 지금 버전의 건강 정보 동의가 있어야 AI로 보낼 수 있다. */
export function profileLoadState(
  profile: MedicalProfile | null,
  currentVersion: string,
): ProfileLoadState {
  if (!profile) return 'none';
  if (profile.consentVersion !== currentVersion) return 'needsReconsent';
  const hasAllergies = Boolean(profile.allergies?.trim());
  return profile.birthYear === null && !hasAllergies ? 'empty' : 'ready';
}

/** 이번 턴에 실을 내 상황. 기기 위치는 지금 쓸 수 있을 때(로그인·위치 동의가 확인됨)만 싣고, 아니면 빼고 나머지는 그대로 둔다. 어림한 위치는 그대로 싣는다. */
export function contextForTurn(
  context: SituationContext,
  isLocationAllowed: boolean,
): SituationContext {
  return isLocationAllowed || context.location?.source === 'ip'
    ? context
    : { ...context, location: null };
}

/**
 * AI 결과의 주변 병원을 잴 중심. 지역이 기기 위치에서 왔으면(장소 이름이 내 위치 표시와 같음) 서버가 흐린 중심 대신
 * 기기에만 있는 정확한 위치를 쓴다. 말한 장소면 AI가 준 중심을 쓴다.
 */
export function nearbyCenter(
  near: { center: LatLng; place: string | null },
  device: (LatLng & { label: string }) | null,
): LatLng {
  return device && near.place === device.label
    ? { lat: device.lat, lng: device.lng }
    : near.center;
}
