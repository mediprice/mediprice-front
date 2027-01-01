export type RangeScale = {
  min: number;
  max: number;
  average?: number | null;
};

/** 극단값("1일당 1,000원") 때문에 직선이면 점이 한쪽 끝에 몰리므로 최저→평균을 0–0.5, 평균→최고를 0.5–1에 놓는다. */
export function rangePosition(
  { min, max, average }: RangeScale,
  value: number,
) {
  if (![min, max, value].every(Number.isFinite)) return 0.5;
  if (max <= min) return 0.5;
  const clamped = Math.min(max, Math.max(min, value));
  if (
    average == null ||
    !Number.isFinite(average) ||
    average <= min ||
    average >= max
  ) {
    return (clamped - min) / (max - min);
  }
  if (clamped <= average) return ((clamped - min) / (average - min)) * 0.5;
  return 0.5 + ((clamped - average) / (max - average)) * 0.5;
}

export function hasRange(
  min: number | null | undefined,
  max: number | null | undefined,
): boolean {
  return (
    min != null &&
    max != null &&
    Number.isFinite(min) &&
    Number.isFinite(max) &&
    max > min
  );
}
