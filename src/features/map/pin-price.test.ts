import { describe, expect, it } from 'vitest';

import { formatPinPrice } from './pin-price';

describe('formatPinPrice', () => {
  it('만 원 단위는 만으로, 소수 한 자리까지 줄인다', () => {
    expect(formatPinPrice(60000)).toBe('6만');
    expect(formatPinPrice(45000)).toBe('4.5만');
    expect(formatPinPrice(1250000)).toBe('125만');
  });

  it('만 원 미만은 천으로 줄인다', () => {
    expect(formatPinPrice(9000)).toBe('9천');
  });
});
