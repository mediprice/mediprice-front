import { describe, expect, it } from 'vitest';

import { prefetchTargets } from './prefetch-targets';

describe('prefetchTargets', () => {
  it('관심 탭은 세션과 관심 목록을 미리 읽는다', () => {
    expect(prefetchTargets('/favorites')).toEqual(['session', 'favorites']);
  });

  it('내 정보와 그 하위 화면은 세션만 미리 읽는다', () => {
    expect(prefetchTargets('/my')).toEqual(['session']);
    expect(prefetchTargets('/my/history')).toEqual(['session']);
  });

  it('쿼리와 해시는 무시한다', () => {
    expect(prefetchTargets('/favorites?x=1#top')).toEqual([
      'session',
      'favorites',
    ]);
  });

  it('다른 경로나 바깥 주소는 미리 읽지 않는다', () => {
    expect(prefetchTargets('/')).toEqual([]);
    expect(prefetchTargets('/myself')).toEqual([]);
    expect(prefetchTargets('https://example.com/my')).toEqual([]);
  });
});
