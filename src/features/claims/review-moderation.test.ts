import { describe, expect, it } from 'vitest';

import { measurePhase } from './review-moderation';

describe('measurePhase', () => {
  const measure = {
    hiddenUntil: '2026-12-19T03:00:00Z',
    reasons: [],
    objectionAvailable: true,
  };

  it('기한 전이면 기한까지 가렸다고 알린다', () => {
    expect(measurePhase(measure, new Date('2026-11-19T00:00:00Z'))).toEqual({
      kind: 'hiddenUntil',
      until: new Date('2026-12-19T03:00:00Z'),
    });
  });

  it('기한이 지났거나 같으면 검토 중이다(처리 전까지 계속 가린다)', () => {
    expect(measurePhase(measure, new Date('2026-12-19T03:00:00Z'))).toEqual({
      kind: 'reviewing',
    });
    expect(measurePhase(measure, new Date('2027-01-01T00:00:00Z'))).toEqual({
      kind: 'reviewing',
    });
  });

  it('시간대가 붙은 기한도 같은 시각으로 비교한다', () => {
    expect(
      measurePhase(
        { ...measure, hiddenUntil: '2026-12-19T12:00:00+09:00' },
        new Date('2026-12-19T02:59:59Z'),
      ).kind,
    ).toBe('hiddenUntil');
  });
});
