import { describe, expect, it } from 'vitest';

import { itemExplanation } from './item-explanation';

const base = {
  name: '처치 및 수술료/도수치료',
  mdivName: '이학요법료',
  sdivName: '도수치료',
  detailName: '도수치료',
  description: null,
};

describe('itemExplanation', () => {
  it('중분류 › 소분류 경로를 만들고 같은 이름은 한 번만 쓴다', () => {
    expect(itemExplanation(base).path).toEqual(['이학요법료', '도수치료']);
    expect(itemExplanation({ ...base, sdivName: '이학요법료' }).path).toEqual([
      '이학요법료',
    ]);
  });

  it('상세분류는 소분류와 다를 때만 보여 준다', () => {
    expect(itemExplanation(base).detail).toBeNull();
    expect(
      itemExplanation({ ...base, detailName: '도수치료(30분 이상)' }).detail,
    ).toBe('도수치료(30분 이상)');
  });

  it('설명은 앞뒤 공백을 지우고, 비었으면 null이다', () => {
    expect(
      itemExplanation({ ...base, description: '  양측 기준입니다. ' })
        .description,
    ).toBe('양측 기준입니다.');
    expect(
      itemExplanation({ ...base, description: '   ' }).description,
    ).toBeNull();
  });

  it('분류 값이 없으면 빈 경로다', () => {
    expect(
      itemExplanation({
        ...base,
        mdivName: null,
        sdivName: null,
        detailName: null,
      }),
    ).toEqual({ path: [], detail: null, description: null });
  });
});
