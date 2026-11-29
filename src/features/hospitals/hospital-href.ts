/** 병원 상세 주소. 항목을 보던 중이면 item을 붙여 그 항목 가격을 먼저 보여 준다. */
export function hospitalHref(ykiho: string, item: string | null) {
  const path = `/hospitals/${encodeURIComponent(ykiho)}` as const;
  return item ? (`${path}?item=${encodeURIComponent(item)}` as const) : path;
}
