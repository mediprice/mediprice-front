import { describe, expect, it } from 'vitest';

import { historyDelta } from './dialog-history';

describe('historyDelta', () => {
  it('열린 수만큼 칸이 없으면 모자란 만큼 쌓는다', () => {
    expect(historyDelta(undefined, 1)).toBe(1);
    expect(historyDelta(1, 2)).toBe(1);
  });

  it('닫혔는데 칸이 남았으면 남은 만큼 되돌린다', () => {
    expect(historyDelta(1, 0)).toBe(-1);
    expect(historyDelta(2, 0)).toBe(-2);
  });

  it('메뉴가 닫히며 다른 창이 열리면 칸을 그대로 쓴다', () => {
    expect(historyDelta(1, 1)).toBe(0);
  });

  it('숫자가 아닌 표시는 칸이 없는 것으로 본다', () => {
    expect(historyDelta('1', 0)).toBe(0);
    expect(historyDelta(-1, 0)).toBe(0);
  });
});
