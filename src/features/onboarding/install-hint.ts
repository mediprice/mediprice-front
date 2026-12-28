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

export type InstallGuide =
  | 'prompt'
  | 'inApp'
  | 'iosSafari'
  | 'iosOther'
  | 'macSafari'
  | 'android'
  | 'desktop'
  | 'unsupported';

/**
 * 앱 설치를 눌렀을 때 이 환경에서 할 수 있는 일. 설치 창을 띄울 수 있으면 'prompt'이고,
 * 나머지는 브라우저가 코드로 설치를 허용하지 않아 그 브라우저의 메뉴 위치를 알려 준다.
 */
export function installGuide(input: {
  userAgent: string;
  /** 아이패드는 맥으로 자신을 알리므로 터치 수로 가린다. */
  maxTouchPoints: number;
  hasPromptEvent: boolean;
}): InstallGuide {
  const ua = input.userAgent;
  if (input.hasPromptEvent) return 'prompt';
  if (/KAKAOTALK|NAVER\(inapp|Instagram|FBAN|FBAV|Line\//i.test(ua))
    return 'inApp';
  const isIos =
    /iPhone|iPad|iPod/.test(ua) ||
    (/Macintosh/.test(ua) && input.maxTouchPoints > 1);
  if (isIos) return /CriOS|FxiOS|EdgiOS/.test(ua) ? 'iosOther' : 'iosSafari';
  if (/Android/.test(ua)) return 'android';
  if (/Chrome|Edg\//.test(ua)) return 'desktop';
  if (/Macintosh/.test(ua) && /Safari/.test(ua)) return 'macSafari';
  return 'unsupported';
}
