'use client';

import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';

import { isLocationConsentActive } from '@/features/auth/consent-status';
import { useSession } from '@/features/auth/use-session';
import {
  type LocationAccess,
  resolveLocationAccess,
} from '@/features/map/location-access';
import { mapQueries } from '@/features/map/queries';
import { stableAccess } from '@/features/map/stable-access';

/** 로그인·위치 동의 상태로 현재 위치를 쓸 수 있는지. 판단 규칙은 resolveLocationAccess를 따른다. */
export function useLocationAccess(): LocationAccess | null {
  const { status } = useSession();
  const consent = useQuery(
    mapQueries.locationConsent(status === 'authenticated'),
  );
  return resolveLocationAccess({
    session: status,
    consent: {
      isPending: consent.isPending,
      isFetching: consent.isFetching,
      isStale: consent.isStale,
      isError: consent.isError,
      isConsentActive: isLocationConsentActive(consent.data),
    },
  });
}

/** 동의 현황을 다시 받는 동안(null)에도 마지막으로 안 값을 돌려준다. 탭을 오갈 때 위치 기능이 깜빡이지 않게 한다. */
export function useStableLocationAccess(): LocationAccess | null {
  const live = useLocationAccess();
  const [last, setLast] = useState(live);
  if (live !== null && live !== last) setLast(live);
  return stableAccess(last, live);
}
