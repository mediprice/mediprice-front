/** 지도 핀에 올릴 짧은 가격. 60000 → 6만, 45000 → 4.5만, 9000 → 9천. 단위 글자는 화면 문구가 아니라 숫자 표기다. */
export function formatPinPrice(won: number): string {
  const trim = (value: number) => String(Math.round(value * 10) / 10);
  // eslint-disable-next-line no-restricted-syntax -- 숫자 단위 표기(만·천)는 번역 문구가 아니다
  return won >= 10_000 ? `${trim(won / 10_000)}만` : `${trim(won / 1_000)}천`;
}
