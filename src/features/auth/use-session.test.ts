import { describe, expect, it, vi } from 'vitest';

import { runWithLogin, type SessionStatus } from './use-session';

describe('runWithLogin', () => {
  it.each<[SessionStatus, 'action' | 'login' | 'recheck' | null]>([
    ['authenticated', 'action'],
    ['anonymous', 'login'],
    ['error', 'recheck'],
    ['pending', null],
  ])('세션이 %s면 %s만 부른다', (status, expected) => {
    const called: string[] = [];
    runWithLogin(status, {
      action: vi.fn(() => called.push('action')),
      login: vi.fn(() => called.push('login')),
      recheck: vi.fn(() => called.push('recheck')),
    });
    expect(called).toEqual(expected ? [expected] : []);
  });
});
