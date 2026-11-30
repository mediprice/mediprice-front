export const SECTIONS = ['prices', 'hours', 'location', 'reviews'] as const;
export type SectionId = (typeof SECTIONS)[number];

/** 탭 아래 선(line)에 닿은 마지막 구역이 현재 위치다. 짧은 마지막 구역은 위에 닿지 못하므로 끝까지 내렸으면 후기를 켠다. */
export function activeSection({
  tops,
  line,
  atEnd,
}: {
  tops: Record<SectionId, number | null>;
  line: number;
  atEnd: boolean;
}): SectionId {
  if (atEnd) return 'reviews';
  let current: SectionId = 'prices';
  for (const id of SECTIONS) {
    const top = tops[id];
    if (top != null && top <= line) current = id;
  }
  return current;
}
