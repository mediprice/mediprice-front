import { afterEach, describe, expect, it, vi } from 'vitest';

import { readDirectionsApp, saveDirectionsApp } from './directions-preference';

function stubStorage(store: Record<string, string>) {
  vi.stubGlobal('window', {
    localStorage: {
      getItem: (key: string) => store[key] ?? null,
      setItem: (key: string, value: string) => {
        store[key] = value;
      },
      removeItem: (key: string) => {
        delete store[key];
      },
    },
  });
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('readDirectionsApp', () => {
  it('저장한 앱을 돌려준다', () => {
    stubStorage({ 'mediprice:directions-app': 'kakao' });
    expect(readDirectionsApp()).toBe('kakao');
  });

  it('모르는 값이면 null이다', () => {
    stubStorage({ 'mediprice:directions-app': 'x' });
    expect(readDirectionsApp()).toBeNull();
  });

  it('저장소가 예외를 던지면 null이다', () => {
    vi.stubGlobal('window', {
      localStorage: {
        getItem: () => {
          throw new Error('blocked');
        },
      },
    });
    expect(readDirectionsApp()).toBeNull();
  });
});

describe('saveDirectionsApp', () => {
  it('저장하고 null이면 지운다', () => {
    const store: Record<string, string> = {};
    stubStorage(store);
    saveDirectionsApp('naver');
    expect(store['mediprice:directions-app']).toBe('naver');
    saveDirectionsApp(null);
    expect(store['mediprice:directions-app']).toBeUndefined();
  });
});
