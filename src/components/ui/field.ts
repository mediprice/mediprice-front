/**
 * 글 입력(input·textarea·날짜·선택 상자)의 한 모양: 회색 채움에 옅은 테두리(흰 바탕에서 입력칸임이 보이게), 12px 모서리, 크기 조절 손잡이 없음. 오류는 aria-invalid로 빨간 테두리, 포커스는 전역 포커스 링이다.
 * 높이와 세로 여백은 쓰는 곳이 붙인다(input은 h-12, textarea는 min-h-* py-3).
 */
export const FIELD_CLASS =
  'w-full min-w-0 resize-none rounded-lg border border-border bg-surface px-4 text-field text-text-primary transition-colors duration-150 ease-standard placeholder:text-text-tertiary hover:bg-surface-strong focus:bg-surface aria-invalid:border-danger';
