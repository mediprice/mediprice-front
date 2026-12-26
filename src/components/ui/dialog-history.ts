const KEY = 'mpSheet';

/** 열린 순서대로 쌓인 대화상자의 닫기 함수. 길이가 곧 기록에 쌓여 있어야 할 칸 수다. */
const openDialogs: (() => void)[] = [];
let isTraversing = false;
let isScheduled = false;
let isListening = false;

/** 기록 칸에 적힌 깊이와 열린 대화상자 수의 차이. 양수면 그만큼 쌓고, 음수면 그만큼 되돌린다. */
export function historyDelta(marked: unknown, open: number) {
  const depth =
    typeof marked === 'number' && Number.isInteger(marked) && marked > 0
      ? marked
      : 0;
  return open - depth;
}

function delta() {
  const state: unknown = window.history.state;
  const marked =
    typeof state === 'object' && state !== null && KEY in state
      ? state[KEY]
      : 0;
  return historyDelta(marked, openDialogs.length);
}

function traverse(steps: number) {
  isTraversing = true;
  window.history.go(steps);
}

/** 같은 순간의 닫힘과 열림(메뉴 → 신고 창)은 한 번에 맞춰 칸을 다시 쓴다. 되돌리는 중에는 끝난 뒤 다시 맞춘다. */
function reconcile() {
  isScheduled = false;
  if (isTraversing) return;
  const steps = delta();
  if (steps < 0) {
    traverse(steps);
    return;
  }
  const depth = openDialogs.length - steps;
  for (let next = depth + 1; next <= openDialogs.length; next++) {
    /** Next가 쓴 state를 그대로 실어야 라우터가 이 칸을 자기 것으로 알고 뒤로 가기에서 새로 고치지 않는다. */
    window.history.pushState(
      { ...window.history.state, [KEY]: next },
      '',
      window.location.href,
    );
  }
}

function schedule() {
  if (isScheduled) return;
  isScheduled = true;
  window.setTimeout(reconcile, 0);
}

function handlePopState(event: PopStateEvent) {
  if (isTraversing) {
    isTraversing = false;
    /**
     * 우리가 되돌린 칸은 주소가 같아 라우터가 알 필요가 없다. 알리면 닫으면서 시작한 이동(필터 적용, 시트 안 링크)을 라우터가 버린다.
     * 그 사이 이동이 먼저 끝나 엉뚱한 칸에 닿았으면 라우터가 따라오게 그대로 알린다.
     */
    if (delta() === 0) event.stopImmediatePropagation();
    reconcile();
    return;
  }
  const steps = delta();
  /** 시트 안의 링크로 떠났다 돌아오면 주인 없는 칸에 닿는다. 그 칸은 건너뛴다. */
  if (steps < 0) traverse(steps);
  else
    openDialogs
      .slice(openDialogs.length - steps)
      .reverse()
      .forEach((close) => close());
}

/** 새로 고침으로 남은 주인 없는 칸을 치운다. */
export function syncDialogHistory() {
  if (!isListening) {
    isListening = true;
    /** capture로 걸어 라우터의 리스너보다 먼저 받는다. */
    window.addEventListener('popstate', handlePopState, true);
  }
  schedule();
}

/**
 * 대화상자가 열려 있는 동안 기록 한 칸을 쌓아 뒤로 가기가 화면을 떠나지 않고 맨 위 대화상자 하나만 닫게 한다.
 * 돌려주는 함수는 닫혔을 때 부른다. 닫기 버튼·Esc·바깥 누름으로 닫혔으면 쌓은 칸을 되돌려 찌꺼기를 남기지 않는다.
 */
export function holdDialogHistory(close: () => void) {
  openDialogs.push(close);
  syncDialogHistory();
  return () => {
    const index = openDialogs.indexOf(close);
    if (index !== -1) openDialogs.splice(index, 1);
    schedule();
  };
}
