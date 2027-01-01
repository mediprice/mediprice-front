/** 비교 화면·지도·내 정보·법적 문서는 비교와 상관없거나 자체 하단 바가 있어 비교함 바를 띄우지 않는다. */
const HIDDEN_EXACT = new Set([
  '/compare',
  '/map',
  '/privacy',
  '/terms',
  '/location-terms',
]);
const HIDDEN_PREFIXES = ['/my/', '/policy/'];

/** 모바일 병원 상세는 하단에 관심·전화·길찾기 바가 있어 숨기고, 후기 쓰기 같은 하위 화면은 제외한다. */
const HOSPITAL_DETAIL = /^\/hospitals\/[^/]+$/;

export function isTrayHiddenOn(
  pathname: string,
  { isMobile = false }: { isMobile?: boolean } = {},
) {
  return (
    HIDDEN_EXACT.has(pathname) ||
    HIDDEN_PREFIXES.some((prefix) => pathname.startsWith(prefix)) ||
    (isMobile && HOSPITAL_DETAIL.test(pathname))
  );
}
