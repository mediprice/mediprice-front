import { describe, expect, it } from 'vitest';

import { stableAccess } from './stable-access';

describe('stableAccess', () => {
  it('다시 확인하는 동안(null)에는 마지막으로 안 값을 유지한다', () => {
    expect(stableAccess('ready', null)).toBe('ready');
  });

  it('새 값이 오면 그 값을 쓴다(철회·로그아웃 포함)', () => {
    expect(stableAccess('ready', 'needsConsent')).toBe('needsConsent');
    expect(stableAccess('ready', 'signedOut')).toBe('signedOut');
    expect(stableAccess(null, null)).toBeNull();
  });
});
