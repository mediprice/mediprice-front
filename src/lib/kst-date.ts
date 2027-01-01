const KST_OFFSET_MS = 9 * 60 * 60 * 1000;

/** 기기 시간대와 관계없는 한국 날짜(YYYY-MM-DD)이며, 서머타임이 없어 +9시간이면 된다. */
export function kstDate(now = new Date()) {
  return new Date(now.getTime() + KST_OFFSET_MS).toISOString().slice(0, 10);
}
