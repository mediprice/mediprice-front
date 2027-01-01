import { readItem, safeStorage, writeItem } from '@/lib/safe-storage';

/** 실제 홈의 data-tour 요소를 이 순서로 밝힌다. */
export const TOUR_STEPS = ['ask', 'location'] as const;
export type TourStep = (typeof TOUR_STEPS)[number];

/** 홈 화면 앱으로 처음 열면 브라우저에서 봤더라도 한 번 더 보여 주려고 키를 나눈다. */
function tourSeenKey() {
  const isApp = window.matchMedia('(display-mode: standalone)').matches;
  return isApp ? 'mediprice:tour-seen-app' : 'mediprice:tour-seen';
}

/** "사용법 다시 보기"(forced)는 본 적이 있어도, 화면 폭과 관계없이 보여 준다. */
export function shouldShowTour(input: {
  isMobile: boolean;
  seen: boolean;
  forced: boolean;
}): boolean {
  if (input.forced) return true;
  return input.isMobile && !input.seen;
}

/** 저장소를 못 쓰면 본 것으로 쳐서 매번 뜨지 않게 한다. */
export function readTourSeen(): boolean {
  if (!safeStorage('local')) return true;
  return readItem('local', tourSeenKey()) === '1';
}

export function markTourSeen() {
  writeItem('local', tourSeenKey(), '1');
}
