/** 홈 분야 하위 칩 중 이름만으로 뜻을 알기 어려운 것. 설명 문구는 messages/ko/search.json의 category.subHints.<코드>에 있다. */
const SUB_HINT_CODES = [
  '1070Z010',
  '1070Z020',
  '1070Z030',
  '1070Z040',
  '1070Z050',
  '1070Z060',
  '1070Z070',
  '1070Z080',
  '1070Z090',
  '1100Z010',
  '1100Z020',
  '1100Z030',
  '1100Z040',
  '1100Z050',
  '1100Z060',
  '1100Z070',
  '1100Z080',
  '1180Z010',
  '1180Z020',
  '1991B010',
  '1991B020',
  '1991C030',
  '1991C040',
  '1991C050',
  '1991C150',
] as const;

export type SubHintCode = (typeof SUB_HINT_CODES)[number];

/** 설명을 써 둔 하위 분류면 문구 키(코드)를, 아니면 null을 돌려준다. MRI 부위처럼 이름이 곧 설명인 칩은 두지 않는다. */
export function subHintKey(code: string): SubHintCode | null {
  return SUB_HINT_CODES.find((known) => known === code) ?? null;
}
