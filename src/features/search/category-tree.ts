import type { components } from '@/lib/api/schema';

type NpayCategory = components['schemas']['NpayCategoryResponse'];

type CategoryNode = { code: string; name: string };

export type CategoryView = {
  /** 전체 분류(와 홈 분야) 아래의 경로로, 마지막이 지금 보는 분류다. */
  trail: CategoryNode[];
  /** 항목을 조회할 백엔드 분류 코드와 그 공식 이름이다. */
  scopeCodes: string[];
  scopeNames: string[];
  chips: CategoryNode[];
  /** "전체" 칩이 가리키는 code 파라미터로, undefined면 홈 분야 자체다. */
  parentCode: string | undefined;
  selectedCode: string | undefined;
};

function toNode(code: string, name: string | null): CategoryNode {
  return { code, name: name?.trim() || code };
}

function childrenOf(category: NpayCategory) {
  return category.subCategories.flatMap((sub) =>
    sub.code ? [toNode(sub.code, sub.name)] : [],
  );
}

export function resolveCategoryView(
  categories: readonly NpayCategory[],
  { homeCodes, code }: { homeCodes?: readonly string[]; code?: string },
): CategoryView | null {
  if (homeCodes?.length) {
    const majors = homeCodes
      .map((homeCode) => categories.find((c) => c.code === homeCode))
      .filter((c): c is NpayCategory => c !== undefined);
    const [onlyMajor] = majors;
    const chips =
      majors.length === 1 && onlyMajor
        ? childrenOf(onlyMajor)
        : majors.map((c) => toNode(c.code, c.name));
    const selected = code ? chips.find((chip) => chip.code === code) : null;
    if (code && !selected) return null;
    return {
      trail: selected ? [selected] : [],
      scopeCodes: selected ? [selected.code] : [...homeCodes],
      scopeNames: selected
        ? [selected.name]
        : majors.map((c) => toNode(c.code, c.name).name),
      chips,
      parentCode: undefined,
      selectedCode: selected?.code,
    };
  }

  if (!code) return null;
  const major = categories.find((c) => c.code === code);
  if (major) {
    return {
      trail: [toNode(major.code, major.name)],
      scopeCodes: [major.code],
      scopeNames: [toNode(major.code, major.name).name],
      chips: childrenOf(major),
      parentCode: major.code,
      selectedCode: undefined,
    };
  }
  for (const parent of categories) {
    const chips = childrenOf(parent);
    const selected = chips.find((chip) => chip.code === code);
    if (!selected) continue;
    return {
      trail: [toNode(parent.code, parent.name), selected],
      scopeCodes: [code],
      scopeNames: [selected.name],
      chips,
      parentCode: parent.code,
      selectedCode: code,
    };
  }
  return null;
}

export function otherCategories(
  categories: readonly NpayCategory[],
  homeCodes: readonly string[],
) {
  return categories
    .filter((category) => !homeCodes.includes(category.code))
    .map((category) => toNode(category.code, category.name))
    .sort((a, b) => a.name.localeCompare(b.name, 'ko'));
}
