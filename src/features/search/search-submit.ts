/** 검색 양식이 갈 주소. 검색어가 비었으면 `null`이다(보내지 않고 안내한다). `next/form`이 만드는 주소와 같은 순서다. */
export function searchSubmitHref(data: FormData): string | null {
  const keyword = data.get('q');
  if (typeof keyword !== 'string' || !keyword.trim()) return null;
  const search = new URLSearchParams();
  for (const [name, value] of data) {
    if (typeof value === 'string') search.append(name, value);
  }
  return `/search?${search.toString()}`;
}
