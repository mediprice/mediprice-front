const KEY = 'mpDepth';

type Snapshot = { depth: number; length: number };

/** 표시가 있으면(뒤로·앞으로·새로 고침) 그 값을 쓰고, 없으면 기록 길이가 늘었을 때만 앞 칸 + 1로 본다(replace는 같은 깊이). */
export function nextDepth(
  stamped: unknown,
  length: number,
  previous: Snapshot | null,
): number {
  if (typeof stamped === 'number' && Number.isInteger(stamped) && stamped >= 0)
    return stamped;
  if (!previous) return 0;
  return length > previous.length ? previous.depth + 1 : previous.depth;
}

let last: Snapshot | null = null;

export function stampHistoryDepth() {
  const state: Record<string, unknown> = window.history.state ?? {};
  const depth = nextDepth(state[KEY], window.history.length, last);
  last = { depth, length: window.history.length };
  if (state[KEY] !== depth) {
    window.history.replaceState(
      { ...state, [KEY]: depth },
      '',
      window.location.href,
    );
  }
}

export function canGoBackInApp() {
  const state: unknown = window.history.state;
  const depth =
    typeof state === 'object' && state !== null && KEY in state
      ? state[KEY]
      : undefined;
  return typeof depth === 'number' && depth > 0;
}
