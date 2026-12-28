import { describe, expect, it } from 'vitest';

import { relaxedKeyword } from './relaxed-keyword';

describe('relaxedKeyword', () => {
  it('띄어쓰기를 빼고 꼬리말 하나를 뗀다', () => {
    expect(relaxedKeyword('도수 치료')).toBe('도수치료');
    expect(relaxedKeyword('도수치료비')).toBe('도수치료');
    expect(relaxedKeyword('임플란트 가격')).toBe('임플란트');
    expect(relaxedKeyword('라식수술')).toBe('라식');
    expect(relaxedKeyword('대상포진 주사')).toBe('대상포진');
  });

  it('일상어를 항목 이름에 쓰이는 말로 바꾼다', () => {
    expect(relaxedKeyword('엠알아이')).toBe('MRI');
    expect(relaxedKeyword('스케일링')).toBe('치석');
    expect(relaxedKeyword('수면내시경 비용')).toBe('진정내시경');
    expect(relaxedKeyword('허리 mri')).toBe('요천추');
    expect(relaxedKeyword('무릎 엠알아이')).toBe('슬관절');
    expect(relaxedKeyword('어깨 통증')).toBe('견관절');
    expect(relaxedKeyword('어깨')).toBe('견관절');
  });

  it('부위와 치료를 함께 쓰면 치료 이름으로 찾는다', () => {
    expect(relaxedKeyword('허리 도수치료')).toBe('도수치료');
    expect(relaxedKeyword('어깨 충격파')).toBe('충격파');
  });

  it('바뀌는 게 없거나 너무 짧아지면 null이다', () => {
    expect(relaxedKeyword('임플란트')).toBeNull();
    expect(relaxedKeyword('  도수  ')).toBeNull();
    expect(relaxedKeyword('주사')).toBeNull();
    expect(relaxedKeyword('수비')).toBeNull();
  });
});
