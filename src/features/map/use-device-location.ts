'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect, useEffectEvent, useRef } from 'react';

import { openLoginDialog } from '@/features/auth/login-dialog-store';

import { shouldLocateOnEntry } from './location-access';
import type { LatLng } from './map-geo';
import { savePendingLocation, takePendingLocation } from './pending-location';
import { locationUsageMutations } from './queries';
import { useGeolocation } from './use-geolocation';
import { useStableLocationAccess } from './use-location-access';
import { useLocationConsent } from './use-location-consent';

const currentPath = () => window.location.pathname + window.location.search;

/**
 * 지도 밖 화면(항목 가격·AI 찾기)에서 기기 위치를 쓰는 흐름. 로그인 → 위치 동의 → 브라우저 권한 순서는 지도와 같다.
 * 권한이 이미 있고 동의도 있으면 들어올 때 한 번 위치를 잡는다. 잡을 때마다 이용 사실을 한 번 기록한다.
 */
export function useDeviceLocation({
  autoLocate,
  onLocated,
}: {
  autoLocate: boolean;
  /** 사용자가 위치를 잡았을 때(자동 포함) 한 번 부른다. */
  onLocated?: (position: LatLng) => void;
}) {
  const queryClient = useQueryClient();
  const { mutate: recordUsage } = useMutation(
    locationUsageMutations.record(queryClient),
  );
  const access = useStableLocationAccess();
  const geo = useGeolocation();
  const consent = useLocationConsent({
    onAgreed: () => void locate(),
    onDeclined: () => {},
  });
  const hasAutoLocated = useRef(false);
  const hasResumed = useRef(false);

  async function locate() {
    const result = await geo.locate();
    if (result?.status === 'located') {
      recordUsage();
      onLocated?.(result.position);
    }
  }

  /** 로그인하지 않았으면 로그인 창, 동의가 없으면 동의 창, 둘 다 있으면 위치를 찾는다. */
  function requestLocation() {
    if (access === null) return;
    if (access === 'signedOut') {
      savePendingLocation(currentPath());
      openLoginDialog({ reason: 'location' });
    } else if (access === 'needsConsent') {
      consent.open();
    } else {
      void locate();
    }
  }

  const autoLocateOnce = useEffectEvent(() => {
    if (!autoLocate || hasAutoLocated.current || access === null) return;
    if (!shouldLocateOnEntry({ access, permission: geo.permission })) return;
    hasAutoLocated.current = true;
    void locate();
  });
  useEffect(() => autoLocateOnce(), [access, geo.permission]);

  /** 로그인하고 같은 화면으로 돌아왔으면 누르던 "내 위치 사용"을 한 번 이어 한다. */
  const resumeOnce = useEffectEvent(() => {
    if (hasResumed.current || access === null || access === 'signedOut') return;
    hasResumed.current = true;
    if (takePendingLocation(currentPath())) requestLocation();
  });
  useEffect(() => resumeOnce(), [access]);

  const position: LatLng | null =
    access === 'ready' && geo.location.status === 'located'
      ? geo.location.position
      : null;

  return {
    access,
    permission: geo.permission,
    status: geo.location.status,
    position,
    isLocating: geo.location.status === 'locating',
    requestLocation,
    consentDialog: {
      open: consent.isOpen,
      onOpenChange: (open: boolean) => {
        if (!open) consent.close();
      },
      onAgree: consent.agree,
      isSaving: consent.isSaving,
    },
  };
}
