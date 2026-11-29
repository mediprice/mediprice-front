import { describe, expect, it } from 'vitest';

import { resolveItemView } from './item-view';

describe('resolveItemView', () => {
  it('위치를 쓸 수 있고 잡았으면 내 주변 보기다', () => {
    expect(
      resolveItemView({
        access: 'ready',
        geo: 'located',
        consentRevoked: false,
      }),
    ).toBe('nearby');
  });

  it('거부했거나 동의를 철회했거나 로그아웃이면 지역 목록이다', () => {
    expect(
      resolveItemView({
        access: 'ready',
        geo: 'denied',
        consentRevoked: false,
      }),
    ).toBe('regional');
    expect(
      resolveItemView({
        access: 'ready',
        geo: 'located',
        consentRevoked: true,
      }),
    ).toBe('regional');
    expect(
      resolveItemView({
        access: 'signedOut',
        geo: 'idle',
        consentRevoked: false,
      }),
    ).toBe('regional');
  });

  it('위치를 잡는 중이면 기다린다', () => {
    expect(
      resolveItemView({
        access: 'ready',
        geo: 'pending',
        consentRevoked: false,
      }),
    ).toBe('waiting');
  });
});
