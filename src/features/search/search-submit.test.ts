import { describe, expect, it } from 'vitest';

import { searchSubmitHref } from './search-submit';

function form(entries: [string, string][]) {
  const data = new FormData();
  for (const [name, value] of entries) data.append(name, value);
  return data;
}

describe('searchSubmitHref', () => {
  it('검색어가 비었거나 공백뿐이면 보내지 않는다', () => {
    expect(searchSubmitHref(form([['type', 'item']]))).toBeNull();
    expect(searchSubmitHref(form([['q', '   ']]))).toBeNull();
  });

  it('양식 칸 순서대로 검색 주소를 만든다', () => {
    expect(
      searchSubmitHref(
        form([
          ['q', '도수치료'],
          ['type', 'item'],
          ['region', 'seoul'],
        ]),
      ),
    ).toBe(
      '/search?q=%EB%8F%84%EC%88%98%EC%B9%98%EB%A3%8C&type=item&region=seoul',
    );
  });
});
