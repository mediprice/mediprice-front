import { describe, expect, it } from 'vitest';

import { installGuide } from './install-hint';

const guide = (userAgent: string, extra = {}) =>
  installGuide({
    userAgent,
    maxTouchPoints: 0,
    hasPromptEvent: false,
    ...extra,
  });

const IPHONE =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';
const MAC_SAFARI =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15';
const ANDROID_CHROME =
  'Mozilla/5.0 (Linux; Android 14; SM-S918N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36';

describe('installGuide', () => {
  it('설치 창을 띄울 수 있으면 다른 조건보다 먼저 prompt다', () => {
    expect(guide(ANDROID_CHROME, { hasPromptEvent: true })).toBe('prompt');
  });

  it('브라우저별로 안내를 가린다', () => {
    expect(guide(IPHONE)).toBe('iosSafari');
    expect(guide(IPHONE.replace('Version/18.0', 'CriOS/130.0'))).toBe(
      'iosOther',
    );
    expect(guide(MAC_SAFARI, { maxTouchPoints: 5 })).toBe('iosSafari');
    expect(guide(MAC_SAFARI)).toBe('macSafari');
    expect(guide(ANDROID_CHROME)).toBe('android');
    expect(guide(`${IPHONE} KAKAOTALK 10.0`)).toBe('inApp');
    expect(
      guide(
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36',
      ),
    ).toBe('desktop');
    expect(
      guide(
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:130.0) Gecko/20100101 Firefox/130.0',
      ),
    ).toBe('unsupported');
  });
});
