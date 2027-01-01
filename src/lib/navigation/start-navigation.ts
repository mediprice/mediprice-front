/** 진행 막대가 듣고, 오프라인이면 연결 안내가 취소하는 창 이벤트다. */
export const NAVIGATE_EVENT = 'app:navigate';

/** `false`면 이동하지 말아야 하고(오프라인 안내), 같은 주소면 막대가 끝날 계기가 없어 띄우지 않는다. */
export function startNavigation(href?: string): boolean {
  if (href !== undefined) {
    const url = new URL(href, window.location.href);
    if (
      url.origin === window.location.origin &&
      url.pathname === window.location.pathname &&
      url.search === window.location.search
    ) {
      return true;
    }
  }
  return window.dispatchEvent(new Event(NAVIGATE_EVENT, { cancelable: true }));
}
