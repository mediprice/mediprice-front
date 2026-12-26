import { describe, expect, it } from 'vitest';

import { isRepeatClick } from './button';

describe('isRepeatClick', () => {
  const last = { at: 1000, x: 100, y: 200 };

  it('같은 자리를 0.3초 안에 다시 누르면 두 번 누름이다', () => {
    expect(isRepeatClick(last, { at: 1200, x: 104, y: 195 })).toBe(true);
  });

  it('0.3초가 지났거나 다른 자리면 새 누름이다', () => {
    expect(isRepeatClick(last, { at: 1300, x: 100, y: 200 })).toBe(false);
    expect(isRepeatClick(last, { at: 1100, x: 160, y: 200 })).toBe(false);
    expect(isRepeatClick(last, { at: 1100, x: 100, y: 260 })).toBe(false);
  });
});
