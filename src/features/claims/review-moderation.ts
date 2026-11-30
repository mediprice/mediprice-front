import type { components } from '@/lib/api/schema';

export type TemporaryMeasure =
  components['schemas']['TemporaryMeasureResponse'];

export type MeasurePhase =
  { kind: 'hiddenUntil'; until: Date } | { kind: 'reviewing' };

/** 기한이 지나도 운영자가 처리하기 전까지는 계속 가려 두므로(EXPIRED_PENDING) 그때는 "검토 중"으로 보여 준다. */
export function measurePhase(
  measure: TemporaryMeasure,
  now: Date,
): MeasurePhase {
  const until = new Date(measure.hiddenUntil);
  return until.getTime() > now.getTime()
    ? { kind: 'hiddenUntil', until }
    : { kind: 'reviewing' };
}
