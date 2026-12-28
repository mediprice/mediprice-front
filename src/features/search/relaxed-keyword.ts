/* eslint-disable no-restricted-syntax -- 꼬리말과 일상어는 화면 문구가 아니라 사용자가 입력한 검색어에서 찾아 바꿀 값이다. */
/** 사람들이 붙여 쓰는 꼬리말. 항목 이름에는 보통 없다. 긴 것부터 뗀다. */
const SUFFIXES = ['가격', '비용', '수술', '주사', '시술', '값', '비'] as const;

/**
 * 일상에서 쓰는 말과 공개 항목 이름에 쓰이는 말. 오른쪽 값은 모두 실제로 검색되는 것을 확인했다.
 * shortcut: 프런트에 둔 작은 사전이다. 백엔드 검색이 동의어를 지원하면 지운다.
 */
const EVERYDAY_WORDS: readonly (readonly [string, string])[] = [
  ['엠알아이', 'MRI'],
  ['스케일링', '치석'],
  ['수면내시경', '진정내시경'],
  ['백내장', '인공수정체'],
  ['프롤로', '증식치료'],
  ['예방접종', '백신'],
  ['예방주사', '백신'],
  ['입원실', '상급병실'],
  ['병실', '상급병실'],
];

/** 몸 부위를 가리키는 일상어. 공개 항목에서는 영상 검사(MRI·초음파) 이름에만 쓰인다. */
const BODY_PARTS: readonly (readonly [string, string])[] = [
  ['허리', '요천추'],
  ['어깨', '견관절'],
  ['무릎', '슬관절'],
  ['손목', '수관절'],
  ['팔꿈치', '주관절'],
  ['골반', '고관절'],
  ['엉덩이', '고관절'],
];

/** 부위와 함께 써도 부위 이름만으로 찾는 편이 맞는 말. */
const IMAGING_WORDS = /^(mri|초음파|촬영|사진|검사|통증|아픔)?$/i;

/**
 * 항목이 0건일 때 한 번 더 찾아 볼 검색어. 띄어쓰기를 빼고("도수 치료"→"도수치료"), 일상어를 항목 이름에 쓰이는 말로 바꾸고
 * ("엠알아이"→"MRI", "허리 mri"→"요천추"), 끝의 꼬리말 하나를 뗀다("임플란트 가격"→"임플란트"). 바뀌는 게 없으면 null이다.
 */
export function relaxedKeyword(keyword: string): string | null {
  const original = keyword.trim();
  let next = original.replace(/\s+/g, '');
  for (const [word, official] of EVERYDAY_WORDS) {
    next = next.replace(word, official);
  }
  const part = BODY_PARTS.find(([word]) => next.includes(word));
  if (part) {
    const rest = next.replace(part[0], '');
    next = IMAGING_WORDS.test(rest) ? part[1] : rest;
  }
  const suffix = SUFFIXES.find(
    (value) => next.endsWith(value) && next.length >= value.length + 2,
  );
  if (suffix) next = next.slice(0, -suffix.length);
  return next && next !== original ? next : null;
}
