import { describe, expect, it } from 'vitest';

import { heldDepth, historyDelta } from './dialog-history';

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

describe('heldDepth', () => {
  it('표시가 있으면 표시를 따른다', () => {
    expect(heldDepth(2, { length: 5, depth: 1 }, 5)).toBe(2);
  });

  it('표시가 지워졌어도 기록 길이가 그대로면 우리 칸이다', () => {
    expect(heldDepth(undefined, { length: 5, depth: 1 }, 5)).toBe(1);
  });

  it('새 칸이 쌓였거나 기록이 꽉 찼으면 우리 칸으로 보지 않는다', () => {
    expect(heldDepth(undefined, { length: 5, depth: 1 }, 6)).toBe(0);
    expect(heldDepth(undefined, { length: 50, depth: 1 }, 50)).toBe(0);
    expect(heldDepth(undefined, null, 5)).toBe(0);
  });
});
