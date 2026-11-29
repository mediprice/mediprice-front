export type SelectionHistoryAction = 'push' | 'replace' | 'back' | 'none';

/**
 * 고른 병원(?h=)을 주소 기록에 어떻게 남길지. 목록에서 들어갈 때만 한 칸 쌓아 휴대폰 뒤로 가기가 카드를 닫게 하고,
 * 병원끼리는 바꿔 쓴다. 공유 주소로 열린 채 들어왔으면 뒤로 가면 사이트를 떠나므로 닫을 때도 바꿔 쓴다.
 */
export function selectionHistoryAction({
  from,
  to,
  enteredWithSelection,
}: {
  from: string | null;
  to: string | null;
  enteredWithSelection: boolean;
}): SelectionHistoryAction {
  if (from === to) return 'none';
  if (from === null) return 'push';
  if (to !== null) return 'replace';
  return enteredWithSelection ? 'replace' : 'back';
}
