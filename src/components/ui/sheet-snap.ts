/** 시트 높이. peek: 머리만, half: 화면 반쯤, full: 위까지. */
export type SheetSnap = 'peek' | 'half' | 'full';

export type SheetLayout = {
  /** 시트가 움직이는 영역의 높이(px). */
  height: number;
  /** 숨김일 때 보이는 높이(손잡이 + 머리, px). */
  peek: number;
  /** 반 높이일 때 시트가 가리는 비율. */
  halfRatio: number;
};

const ORDER: readonly SheetSnap[] = ['peek', 'half', 'full'];
/** 이보다 빠르게(px/ms) 놓으면 가까운 높이가 아니라 움직이던 방향의 다음 높이로 간다. */
const FLICK_VELOCITY = 0.5;

/** 시트 윗변의 위치(px, 영역 위에서부터). 숨김은 반보다 위로 올라가지 않는다. */
export function sheetTop(snap: SheetSnap, layout: SheetLayout): number {
  const half = Math.round(layout.height * (1 - layout.halfRatio));
  if (snap === 'full') return 0;
  if (snap === 'half') return half;
  return Math.max(half, layout.height - layout.peek);
}

/** 손을 뗀 위치와 속도(아래가 +)로 붙을 높이를 정한다. */
export function settleSnap({
  top,
  velocity,
  layout,
}: {
  top: number;
  velocity: number;
  layout: SheetLayout;
}): SheetSnap {
  const tops = ORDER.map((snap) => ({ snap, top: sheetTop(snap, layout) }));
  if (Math.abs(velocity) > FLICK_VELOCITY) {
    const ahead =
      velocity > 0
        ? tops
            .filter((entry) => entry.top > top)
            .sort((a, b) => a.top - b.top)[0]
        : tops
            .filter((entry) => entry.top < top)
            .sort((a, b) => b.top - a.top)[0];
    if (ahead) return ahead.snap;
  }
  return tops.reduce((best, entry) =>
    Math.abs(entry.top - top) < Math.abs(best.top - top) ? entry : best,
  ).snap;
}

/**
 * 시트 안 내용을 끄는 손짓을 시트가 가져갈지. 맨 위에서 아래로 끌면 시트가 내려가고,
 * 다 펼치기 전에 위로 끌면 시트부터 올린다. 그 밖에는 내용 스크롤이다.
 */
export function shouldDragSheet({
  scrollTop,
  deltaY,
  snap,
  docked = false,
}: {
  scrollTop: number;
  deltaY: number;
  snap: SheetSnap;
  /** 넓은 화면에서 시트를 평범한 흐름(static)으로 풀어 둔 상태. 손짓은 모두 스크롤이다. */
  docked?: boolean;
}): boolean {
  if (docked) return false;
  if (deltaY > 0) return scrollTop <= 0;
  if (deltaY < 0) return snap !== 'full';
  return false;
}

/** 손잡이를 누를 때: 한 단계씩 오르고, 맨 위에서는 숨김으로. */
export function nextSnapOnTap(snap: SheetSnap): SheetSnap {
  return snap === 'full' ? 'peek' : stepSnap(snap, 1);
}

/** 화살표 키: 한 단계씩, 끝에서 멈춘다. */
export function stepSnap(snap: SheetSnap, delta: 1 | -1): SheetSnap {
  const index = ORDER.indexOf(snap) + delta;
  return ORDER[Math.min(ORDER.length - 1, Math.max(0, index))] ?? snap;
}
