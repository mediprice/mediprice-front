type ItemFields = {
  mdivName: string | null;
  sdivName: string | null;
  detailName: string | null;
  description: string | null;
};

/** 분류 경로(중분류 › 소분류)와 겹치는 상세분류는 다시 보이지 않게 뺀다. */
export function itemExplanation(item: ItemFields) {
  const path = [item.mdivName, item.sdivName]
    .map((name) => name?.trim())
    .filter((name): name is string => Boolean(name))
    .filter((name, index, names) => names.indexOf(name) === index);
  const detail = item.detailName?.trim() || null;
  return {
    path,
    detail: detail && !path.includes(detail) ? detail : null,
    description: item.description?.trim() || null,
  };
}
