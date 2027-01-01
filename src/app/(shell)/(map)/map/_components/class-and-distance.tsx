'use client';

import { useDistanceLabel } from '@/features/map/use-distance-label';

/** 거리를 모르면 종별만 쓴다. */
export function ClassAndDistance({
  className,
  distanceMeters,
}: {
  className: string | null;
  distanceMeters: number | null;
}) {
  return distanceMeters === null ? (
    <>{className}</>
  ) : (
    <WithDistance className={className} meters={distanceMeters} />
  );
}

function WithDistance({
  className,
  meters,
}: {
  className: string | null;
  meters: number;
}) {
  const distance = useDistanceLabel(meters);
  return <>{[className, distance].filter(Boolean).join(' · ')}</>;
}
