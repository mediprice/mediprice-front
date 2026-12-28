import { afterEach, describe, expect, it, vi } from 'vitest';

import { NAVIGATE_EVENT, startNavigation } from './start-navigation';

function stubWindow(href: string) {
  const target = new EventTarget();
  const seen = vi.fn();
  target.addEventListener(NAVIGATE_EVENT, seen);
  vi.stubGlobal('window', Object.assign(target, { location: new URL(href) }));
  return { target, seen };
}

afterEach(() => vi.unstubAllGlobals());

describe('startNavigation', () => {
  it('다른 주소로 가면 이벤트를 알리고 true를 준다', () => {
    const { seen } = stubWindow('https://app.test/items/A?sort=price');
    expect(startNavigation('/items/A?sort=name')).toBe(true);
    expect(startNavigation()).toBe(true);
    expect(seen).toHaveBeenCalledTimes(2);
  });

  it('같은 주소(해시만 다른 경우 포함)면 막대를 띄우지 않는다', () => {
    const { seen } = stubWindow('https://app.test/items/A?sort=price');
    expect(startNavigation('/items/A?sort=price')).toBe(true);
    expect(startNavigation('/items/A?sort=price#reviews')).toBe(true);
    expect(seen).not.toHaveBeenCalled();
  });

  it('듣는 쪽이 취소하면(오프라인) false를 준다', () => {
    const { target } = stubWindow('https://app.test/');
    target.addEventListener(NAVIGATE_EVENT, (event) => event.preventDefault());
    expect(startNavigation('/map')).toBe(false);
  });
});
