import { describe, expect, it } from 'vitest';

import { installHintKind } from './install-hint';

const base = {
  standalone: false,
  hasPromptEvent: false,
  isIos: false,
  dismissed: false,
};

describe('installHintKind', () => {
  it('이미 홈 화면 앱으로 열었으면 안내하지 않는다', () => {
    expect(
      installHintKind({ ...base, standalone: true, hasPromptEvent: true }),
    ).toBeNull();
  });

  it('설치 이벤트가 있으면 설치 버튼을 보여 준다', () => {
    expect(installHintKind({ ...base, hasPromptEvent: true })).toBe('prompt');
  });

  it('iOS는 이벤트가 없어 공유 메뉴 안내를 보여 준다', () => {
    expect(installHintKind({ ...base, isIos: true })).toBe('ios');
  });

  it('닫았거나 방법이 없으면 null이다', () => {
    expect(
      installHintKind({ ...base, hasPromptEvent: true, dismissed: true }),
    ).toBeNull();
    expect(installHintKind(base)).toBeNull();
  });
});
