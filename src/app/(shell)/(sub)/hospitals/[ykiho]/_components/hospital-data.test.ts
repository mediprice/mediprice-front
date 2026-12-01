import { describe, expect, it } from 'vitest';

import { loadHospital } from './hospital-data';

describe('loadHospital', () => {
  it('병원 키 형식이 아니면 백엔드에 묻지 않고 404다', () => {
    expect(() => loadHospital('/../')).toThrow(
      expect.objectContaining({ digest: 'NEXT_HTTP_ERROR_FALLBACK;404' }),
    );
  });
});
