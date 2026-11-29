export type InstallHintKind = 'prompt' | 'ios';

export const INSTALL_HINT_DISMISSED_KEY = 'mediprice:install-hint-dismissed';

/**
 * 홈 화면 추가 안내의 종류. 이미 홈 화면 앱으로 열었으면(standalone) 안내하지 않는다.
 * 안드로이드 크롬은 beforeinstallprompt로 설치 창을 띄우고, iOS 사파리는 그 이벤트가 없어 공유 메뉴 안내 문구를 쓴다.
 */
export function installHintKind(input: {
  standalone: boolean;
  hasPromptEvent: boolean;
  isIos: boolean;
  dismissed: boolean;
}): InstallHintKind | null {
  if (input.standalone || input.dismissed) return null;
  if (input.hasPromptEvent) return 'prompt';
  return input.isIos ? 'ios' : null;
}
