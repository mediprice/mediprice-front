import { describe, expect, it } from 'vitest';

import { coarsenLatLng } from '@/features/map/map-geo';

import {
  ageBandFromBirthYear,
  contextForTurn,
  nearbyCenter,
  profileLoadState,
  summarizeProfile,
  toTurnContext,
} from './context';

const NOW = new Date('2026-11-29T12:00:00+09:00');

describe('ageBandFromBirthYear', () => {
  it('출생 연도로 나이대를 고른다', () => {
    expect(ageBandFromBirthYear(1984, NOW)).toBe('40s');
    expect(ageBandFromBirthYear(2015, NOW)).toBe('10s');
    expect(ageBandFromBirthYear(1950, NOW)).toBe('70plus');
  });

  it('출생 연도가 없거나 미래면 null이다', () => {
    expect(ageBandFromBirthYear(null, NOW)).toBeNull();
    expect(ageBandFromBirthYear(2030, NOW)).toBeNull();
  });
});

describe('summarizeProfile', () => {
  it('나이대와 알레르기를 한 줄로 요약한다', () => {
    expect(summarizeProfile({ ageBand: '40s', allergies: ' 페니실린 ' })).toBe(
      '40대, 알레르기: 페니실린',
    );
    expect(summarizeProfile({ ageBand: null, allergies: '조영제' })).toBe(
      '알레르기: 조영제',
    );
    expect(summarizeProfile({ ageBand: '70plus', allergies: '' })).toBe(
      '70대 이상',
    );
  });

  it('둘 다 비었으면 null이다', () => {
    expect(summarizeProfile({ ageBand: 'none', allergies: '' })).toBeNull();
    expect(summarizeProfile({ ageBand: null, allergies: '   ' })).toBeNull();
  });

  it('200자를 넘으면 자른다', () => {
    const summary = summarizeProfile({
      ageBand: '30s',
      allergies: '가'.repeat(400),
    });
    expect(summary?.length).toBe(200);
  });
});

describe('toTurnContext', () => {
  it('위치는 흐려서 싣고, 프로필이 비었으면 profile 키가 없다', () => {
    const position = { lat: 37.59876, lng: 126.91543 };
    expect(
      toTurnContext({
        location: { ...position, label: '내 위치', source: 'device' },
        ageBand: null,
        allergies: '',
      }),
    ).toEqual({ location: { ...coarsenLatLng(position), label: '내 위치' } });
  });

  it('값이 하나도 없으면 undefined다', () => {
    expect(
      toTurnContext({ location: null, ageBand: 'none', allergies: '' }),
    ).toBeUndefined();
  });

  it('프로필만 있으면 profile만 싣는다', () => {
    expect(
      toTurnContext({ location: null, ageBand: '20s', allergies: '' }),
    ).toEqual({ profile: '20대' });
  });
});

describe('profileLoadState', () => {
  const profile = {
    birthYear: 1984,
    gender: null,
    chronicConditions: null,
    medications: null,
    allergies: '페니실린',
    note: null,
    updatedAt: '2026-11-01T00:00:00Z',
    consentVersion: null,
    consentedAt: null,
  };

  it('프로필이 없으면 none이다', () => {
    expect(profileLoadState(null, 'v2')).toBe('none');
  });

  it('동의 버전이 지금과 다르면 다시 동의해야 한다', () => {
    expect(
      profileLoadState({ ...profile, consentVersion: 'old-version' }, 'v2'),
    ).toBe('needsReconsent');
  });

  it('출생 연도와 알레르기가 모두 비었으면 empty다', () => {
    expect(
      profileLoadState(
        { ...profile, birthYear: null, allergies: ' ', consentVersion: 'v2' },
        'v2',
      ),
    ).toBe('empty');
  });

  it('지금 버전으로 동의했고 값이 있으면 ready다', () => {
    expect(profileLoadState({ ...profile, consentVersion: 'v2' }, 'v2')).toBe(
      'ready',
    );
  });
});

describe('contextForTurn', () => {
  const located = {
    location: {
      lat: 37.6,
      lng: 126.92,
      label: '내 위치',
      source: 'device' as const,
    },
    ageBand: '40s' as const,
    allergies: '',
  };

  it('위치를 지금 쓸 수 있을 때만 위치를 싣는다', () => {
    expect(contextForTurn(located, true).location).not.toBeNull();
  });

  it('접속 주소로 어림한 위치는 동의와 관계없이 싣는다', () => {
    const approx = {
      ...located,
      location: { ...located.location, source: 'ip' as const },
    };
    expect(contextForTurn(approx, false)).toEqual(approx);
  });

  it('동의·로그인을 확인하는 중이거나 없으면 위치를 빼고 나머지는 그대로 둔다', () => {
    expect(contextForTurn(located, false)).toEqual({
      ...located,
      location: null,
    });
  });
});

describe('nearbyCenter', () => {
  const near = { center: { lat: 37.6, lng: 126.92 }, place: '내 위치' };

  it('지역이 기기 위치에서 왔으면 흐린 중심 대신 정확한 내 위치를 쓴다', () => {
    expect(
      nearbyCenter(near, { lat: 37.59876, lng: 126.91543, label: '내 위치' }),
    ).toEqual({ lat: 37.59876, lng: 126.91543 });
  });

  it('말한 장소이거나 기기 위치가 없으면 AI가 준 중심을 쓴다', () => {
    expect(
      nearbyCenter(
        { ...near, place: '응암역' },
        { lat: 37.59876, lng: 126.91543, label: '내 위치' },
      ),
    ).toEqual(near.center);
    expect(nearbyCenter(near, null)).toEqual(near.center);
  });
});
