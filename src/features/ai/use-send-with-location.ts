'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';

import { locationUsageMutations } from '@/features/map/queries';
import { useStableLocationAccess } from '@/features/map/use-location-access';

import type { DailyScope } from './conversation';
import { conversationStore } from './conversation-store';

/** 위치 동의 상태를 대화 저장소에 맞추고, 기기 위치를 실은 턴은 지도와 같은 규칙으로 보낼 때마다 위치 이용 사실을 기록한다. */
export function useSendWithLocation(
  sendTurn: (text: string, scope: DailyScope) => boolean,
  hasLocation: boolean,
) {
  const queryClient = useQueryClient();
  const { mutate: recordLocationUsage } = useMutation(
    locationUsageMutations.record(queryClient),
  );
  const locationAccess = useStableLocationAccess();
  const isLocationAllowed = locationAccess === 'ready';

  useEffect(() => {
    conversationStore.getState().setLocationAllowed(isLocationAllowed);
  }, [isLocationAllowed]);

  /** 위치 동의를 철회했거나 로그아웃했으면 판에 남은 위치를 지운다. */
  useEffect(() => {
    if (locationAccess !== 'needsConsent' && locationAccess !== 'signedOut') {
      return;
    }
    const state = conversationStore.getState();
    if (state.context.location) {
      state.setContext({ ...state.context, location: null });
    }
  }, [locationAccess]);

  return (text: string, sendScope: DailyScope) => {
    const isSent = sendTurn(text, sendScope);
    if (isSent && isLocationAllowed && hasLocation) recordLocationUsage();
    return isSent;
  };
}
