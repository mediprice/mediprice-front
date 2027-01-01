'use client';

import { useQueries } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

import { buildCompareHref } from '@/features/comparison/compare-params';
import { useCompareStore } from '@/features/comparison/compare-store';
import { hospitalQueries } from '@/features/hospitals/queries';
import { ApiError } from '@/lib/api/errors';

const isNotFound = (error: unknown) =>
  error instanceof ApiError &&
  (error.code === 'HOSPITAL_NOT_FOUND' || error.status === 404);

/** 공유받은 주소에 더 이상 공개되지 않는 병원이 섞여 있으면 그 병원만 빼고 다시 연다(전체 비교를 막지 않게). */
export function useMissingHospitals({
  ykihos,
  item,
  dropped,
  isHospitalMissing,
}: {
  ykihos: string[];
  item: string | null;
  dropped: number;
  isHospitalMissing: boolean;
}) {
  const router = useRouter();
  const removeFromBasket = useCompareStore((state) => state.remove);
  const checks = useQueries({
    queries: ykihos.map((ykiho) => ({
      ...hospitalQueries.detail(ykiho),
      enabled: isHospitalMissing,
      retry: false,
    })),
  });
  const isChecking =
    isHospitalMissing && checks.some((check) => check.isPending);
  const missing =
    isHospitalMissing && !isChecking
      ? ykihos.filter((_, index) => isNotFound(checks[index]?.error))
      : [];
  const remaining = ykihos.filter((ykiho) => !missing.includes(ykiho));
  const missingKey = missing.join(',');
  useEffect(() => {
    if (!missingKey || remaining.length === 0) return;
    for (const ykiho of missingKey.split(',')) removeFromBasket(ykiho);
    router.replace(
      buildCompareHref(remaining, item, dropped + missingKey.split(',').length),
      { scroll: false },
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps -- remaining은 missingKey에서 나온다.
  }, [missingKey]);

  return { isChecking, remaining };
}
