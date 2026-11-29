type ItemFields = {
  mdivName: string | null;
  sdivName: string | null;
  detailName: string | null;
  description: string | null;
};

/** 항목 화면 머리에 보일 심평원 분류 경로(중분류 › 소분류), 소분류와 다른 상세분류, 상세분류 설명(cmmtTxt). */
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
