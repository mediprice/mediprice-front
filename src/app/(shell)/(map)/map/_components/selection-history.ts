export type SelectionHistoryAction = 'push' | 'replace' | 'back' | 'none';

/** 목록에서 들어갈 때만 한 칸 쌓아 뒤로 가기가 카드를 닫게 하고, 이 화면이 쌓은 기록이 있을 때만 뒤로 간다. */
export function selectionHistoryAction({
  from,
  to,
  hasPushed,
}: {
  from: string | null;
  to: string | null;
  hasPushed: boolean;
}): SelectionHistoryAction {
  if (from === to) return 'none';
  if (from === null) return 'push';
  if (to !== null) return 'replace';
  return hasPushed ? 'back' : 'replace';
}
