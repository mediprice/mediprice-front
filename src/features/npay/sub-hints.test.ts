import { describe, expect, it } from 'vitest';

import { subHintKey } from './sub-hints';

describe('subHintKey', () => {
  it('홈 분야 하위 칩 중 설명을 써 둔 코드는 키를 돌려준다', () => {
    expect(subHintKey('1070Z050')).toBe('1070Z050');
    expect(subHintKey('1180Z010')).toBe('1180Z010');
    expect(subHintKey('1991B020')).toBe('1991B020');
  });

  it('이름이 곧 설명인 칩(MRI 부위 등)과 홈 분야 밖 코드는 null이다', () => {
    expect(subHintKey('1032A100')).toBeNull();
    expect(subHintKey('1991C060')).toBeNull();
    expect(subHintKey('9999Z010')).toBeNull();
  });
});
