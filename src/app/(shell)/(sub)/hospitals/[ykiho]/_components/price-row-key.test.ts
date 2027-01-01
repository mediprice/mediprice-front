import { describe, expect, it } from 'vitest';

import { priceRowKey } from './price-row-key';

describe('priceRowKey', () => {
  it('항목 코드·세부 항목 이름·가격을 이어 붙이고 가격이 없으면 비운다', () => {
    expect(priceRowKey('MX1220000', { name: '도수치료', price: 50000 })).toBe(
      'MX1220000|도수치료|50000',
    );
    expect(priceRowKey('MX1220000', { name: '도수치료', price: null })).toBe(
      'MX1220000|도수치료|',
    );
  });
});
