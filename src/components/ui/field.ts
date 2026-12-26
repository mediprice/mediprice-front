/**
 * 글 입력(input·textarea·날짜·선택 상자)의 한 모양: 회색 채움, 12px 모서리, 평소에는 테두리 없음. 오류는 aria-invalid로 빨간 테두리, 포커스는 전역 포커스 링이다.
 * 높이와 세로 여백은 쓰는 곳이 붙인다(input은 h-12, textarea는 min-h-* py-3).
 */
export const FIELD_CLASS =
  'w-full min-w-0 rounded-lg border border-transparent bg-surface px-4 text-field text-text-primary transition-colors duration-150 ease-standard placeholder:text-text-tertiary hover:bg-surface-strong focus:bg-surface aria-invalid:border-danger';
