/** 검색어가 비었으면 null이고, 주소는 next/form이 만드는 것과 같은 순서다. */
export function searchSubmitHref(data: FormData): string | null {
  const keyword = data.get('q');
  if (typeof keyword !== 'string' || !keyword.trim()) return null;
  const search = new URLSearchParams();
  for (const [name, value] of data) {
    if (typeof value === 'string') search.append(name, value);
  }
  return `/search?${search.toString()}`;
}
