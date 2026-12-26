/** `startNavigation()`이 알리는 창 이벤트. 진행 막대가 듣고, 오프라인이면 연결 안내가 취소한다. */
export const NAVIGATE_EVENT = 'app:navigate';

/**
 * `router.push/replace` 직전에 불러 이동 진행 막대를 띄운다. `false`면 이동하지 말아야 한다(오프라인이라 안내만 떴다).
 * 지금 주소와 같은 `href`면 주소가 바뀌지 않아 막대가 끝날 계기가 없으므로 띄우지 않는다.
 *
 * @example
 * if (!startNavigation(href)) return;
 * router.push(href);
 */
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
