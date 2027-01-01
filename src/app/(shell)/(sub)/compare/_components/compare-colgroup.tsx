import type { ComparisonHospital } from '@/features/comparison/queries';

/** 본문 표와 위에 겹치는 머리 복사본(StickyNames)의 열 폭이 같아야 해서 한 곳에 둔다. */
export function CompareColgroup({
  hospitals,
  slots,
}: {
  hospitals: readonly ComparisonHospital[];
  slots: number;
}) {
  return (
    <colgroup>
      <col className="w-24 md:w-32 lg:w-47.5" />
      {hospitals.map((hospital) => (
        <col key={hospital.ykiho} />
      ))}
      {Array.from({ length: slots }, (_, index) => (
        <col key={index} className="w-0 lg:w-auto" />
      ))}
    </colgroup>
  );
}
