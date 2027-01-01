/** static은 움직이지 않는 최종 모습, waiting은 화면 밖 시작 모습, playing은 들어와 움직인 뒤 유지되는 모습이다. */
export type FirstViewPhase = 'static' | 'waiting' | 'playing';

/** 이미 화면에 보이는 요소를 숨겼다 다시 보이면 깜빡이므로 playIfVisible이 아니면 static으로 둔다. */
export function startPhase({
  reducedMotion,
  canObserve,
  isInViewport,
  playIfVisible,
}: {
  reducedMotion: boolean;
  canObserve: boolean;
  isInViewport: boolean;
  playIfVisible: boolean;
}): FirstViewPhase {
  if (reducedMotion || !canObserve) return 'static';
  if (isInViewport && !playIfVisible) return 'static';
  return 'waiting';
}

export function isRectInViewport(
  rect: { top: number; bottom: number },
  viewportHeight: number,
) {
  return rect.bottom > 0 && rect.top < viewportHeight;
}
