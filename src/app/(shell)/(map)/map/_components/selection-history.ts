export type SelectionHistoryAction = 'push' | 'replace' | 'back' | 'none';

/**
 * 고른 병원(?h=)을 주소 기록에 어떻게 남길지. 목록에서 들어갈 때만 한 칸 쌓아 휴대폰 뒤로 가기가 카드를 닫게 하고,
 * 병원끼리는 바꿔 쓴다. 이 화면이 직접 쌓은 기록이 있을 때만 닫으며 뒤로 간다(공유 주소로 들어왔거나 주소를 새로 바꿨으면 바꿔 쓴다).
 */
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
