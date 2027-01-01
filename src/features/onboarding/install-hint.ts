import { readItem, safeStorage, writeItem } from '@/lib/safe-storage';

export type InstallHintKind = 'prompt' | 'ios';

const INSTALL_HINT_DISMISSED_KEY = 'mediprice:install-hint-dismissed';

/** 저장소를 못 쓰면 닫은 것으로 쳐서 매번 뜨지 않게 한다. */
export function readInstallHintDismissed(): boolean {
  if (!safeStorage('local')) return true;
  return readItem('local', INSTALL_HINT_DISMISSED_KEY) === '1';
}

export function dismissInstallHint() {
  writeItem('local', INSTALL_HINT_DISMISSED_KEY, '1');
}

/** 안드로이드 크롬은 beforeinstallprompt로 설치 창을 띄우고, 그 이벤트가 없는 iOS 사파리는 공유 메뉴를 안내한다. */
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

/** 'prompt'가 아니면 브라우저가 코드로 설치를 허용하지 않아 그 브라우저의 메뉴 위치를 알려 준다. */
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
