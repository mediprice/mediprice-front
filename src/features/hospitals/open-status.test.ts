import { describe, expect, it } from 'vitest';

import type { components } from '@/lib/api/schema';

import { openStatus } from './open-status';

type OperatingInfo = components['schemas']['OperatingInfo'];

const weekdays = ['MON', 'TUE', 'WED', 'THU', 'FRI'].map((day) => ({
  day,
  start: '09:00',
  end: '18:30',
}));

function info(overrides: Partial<OperatingInfo> = {}): OperatingInfo {
  return {
    hours: weekdays,
    lunch: { weekday: '13:00 ~ 14:00', saturday: null },
    reception: { weekday: null, saturday: null },
    closed: { sunday: null, holiday: null },
    parking: { count: null, feeYn: null, note: null },
    emergency: { dayYn: null, nightYn: null },
    ...overrides,
  };
}

/** 2026-12-01은 화요일이다. KST 시각으로 만든다. */
const kst = (date: string, time: string) =>
  new Date(`${date}T${time}:00+09:00`);

describe('openStatus', () => {
  it('진료 시간 안이면 끝나는 시각과 함께 진료 중이다', () => {
    expect(openStatus(info(), kst('2026-12-01', '14:30'))).toEqual({
      state: 'open',
      until: '18:30',
    });
  });

  it('진료가 끝났으면 closed다', () => {
    expect(openStatus(info(), kst('2026-12-01', '19:00'))).toEqual({
      state: 'closed',
    });
  });

  it('점심시간이면 closed다', () => {
    expect(openStatus(info(), kst('2026-12-01', '13:30'))).toEqual({
      state: 'closed',
    });
  });

  it('그날 진료 시간이 없으면 판단하지 않는다(null)', () => {
    expect(openStatus(info(), kst('2026-12-05', '10:00'))).toBeNull();
  });

  it('4자리 시각(0900)도 읽는다', () => {
    expect(
      openStatus(
        info({ hours: [{ day: 'TUE', start: '0900', end: '1830' }] }),
        kst('2026-12-01', '10:00'),
      ),
    ).toEqual({ state: 'open', until: '18:30' });
  });

  it('시각 형식이 깨졌으면 null이다', () => {
    expect(
      openStatus(
        info({ hours: [{ day: 'TUE', start: '아침', end: '18:30' }] }),
        kst('2026-12-01', '10:00'),
      ),
    ).toBeNull();
  });
});
