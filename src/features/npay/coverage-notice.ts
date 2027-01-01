type CoverageNotice = { id: 'manualTherapy'; sourceUrl: string };

/** 비급여에서 건강보험(관리급여)으로 바뀐 항목과 근거 자료. 문구는 items.coverageNotice.<id>에 둔다. */
const COVERAGE_NOTICES: Record<string, CoverageNotice> = {
  MX1220000: {
    id: 'manualTherapy',
    sourceUrl:
      'https://www.mohw.go.kr/board.es?mid=a10503010100&bid=0027&act=view&list_no=1491109',
  },
};

/** 이 항목에 건강보험 적용 안내가 있으면 돌려준다. 없으면 null이다. */
export function coverageNotice(code: string): CoverageNotice | null {
  return COVERAGE_NOTICES[code] ?? null;
}
