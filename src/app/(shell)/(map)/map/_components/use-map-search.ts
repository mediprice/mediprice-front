'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useEffectEvent, useRef, useState } from 'react';

import { openLoginDialog } from '@/features/auth/login-dialog-store';
import {
  type EntryStep,
  locationEntryStep,
} from '@/features/map/location-access';
import {
  clampToKorea,
  hasMovedAway,
  type LatLng,
  type RadiusOption,
  regionCenter,
  roundLatLng,
} from '@/features/map/map-geo';
import {
  buildMapQuery,
  type MapParams,
  parseMapParams,
} from '@/features/map/map-params';
import {
  savePendingLocation,
  takePendingLocation,
} from '@/features/map/pending-location';
import { locationUsageMutations, mapQueries } from '@/features/map/queries';
import { useGeolocation } from '@/features/map/use-geolocation';
import { useLocationAccess } from '@/features/map/use-location-access';
import { useLocationConsent } from '@/features/map/use-location-consent';
import {
  parsePriceFilters,
  toPriceConditions,
} from '@/features/npay/price-filters';

import type { CenterSource } from './base-caption';
import { searchAfterLocationLoss, visiblePosition } from './location-loss';

/** deferred: 현재 위치를 쓰지 않고 지역 중심(서울시청 등)을 보고 있다. "내 위치 사용"으로 이어 간다. */
export type LocationNotice = 'denied' | 'unavailable' | 'outside' | 'deferred';
/** 지도가 맞출 검색 영역. 사용자 동작마다 새 객체라서 같은 곳을 다시 골라도 지도가 돌아온다. */
export type MapSearch = { center: LatLng; radius: RadiusOption };

/** 항목 화면에서 시·군·구로 좁혀 왔으면 그 조건(가격 목록 조회용). 아니면 null. */
function districtConditionOf(initial: MapParams) {
  if (!initial.item || initial.center || !initial.back) return null;
  const filters = parsePriceFilters(
    Object.fromEntries(new URLSearchParams(initial.back)),
  );
  return filters.sggu ? (toPriceConditions(filters)[0] ?? null) : null;
}

const currentPath = () => window.location.pathname + window.location.search;

/**
 * 검색 중심을 URL(공유한 지역) → 항목 화면에서 좁힌 시·군·구 → 현재 위치 → 접속 주소로 어림한 위치 → 지역 중심 순서로 정한다. 현재 위치는 로그인 + 위치 동의 + 브라우저 권한이
 * 모두 있을 때만 읽는다(docs 13.5). 권한이 이미 있으면 로그인·동의 상태와 위치를 받을 때까지 조회를 미뤄 요청이 두 번
 * 나가지 않게 한다. 현재 위치는 URL에 남기지 않는다(공유 링크로 새지 않게).
 */
export function useMapSearch(initial: MapParams) {
  const [search, setSearch] = useState<MapSearch | null>(
    initial.center ? { center: initial.center, radius: initial.radius } : null,
  );
  const [source, setSource] = useState<CenterSource>(
    initial.center ? 'url' : 'fallback',
  );
  const [mapCenter, setMapCenter] = useState<LatLng | null>(null);
  const [notice, setNotice] = useState<LocationNotice | null>(null);
  const queryClient = useQueryClient();
  const { mutate: recordUsage } = useMutation(
    locationUsageMutations.record(queryClient),
  );
  const access = useLocationAccess();
  /** 동의 현황을 다시 받는 동안(null)에도 마지막으로 안 값. 그동안 내 위치가 깜빡이지 않게 한다. */
  const [knownAccess, setKnownAccess] = useState(access);
  if (access !== null && access !== knownAccess) setKnownAccess(access);
  const geo = useGeolocation();
  const approx = useQuery(mapQueries.approxLocation());
  const fallbackCenter = approx.data ?? regionCenter(initial.region);
  const consent = useLocationConsent({
    onAgreed: () => void locate(),
    /** 동의 창을 닫으면 지역 기준 그대로 두고 그 사실을 알린다. */
    onDeclined: () => {
      if (source === 'fallback') setNotice((current) => current ?? 'deferred');
    },
  });
  const radius = search?.radius ?? initial.radius;
  /** 진입 판단은 화면마다 한 번만 한다. 공유한 지역(URL)으로 들어오면 하지 않는다. */
  const [districtCondition] = useState(() => districtConditionOf(initial));
  const district = useQuery({
    ...mapQueries.districtCenter(initial.item ?? '', districtCondition ?? {}),
    enabled: districtCondition !== null,
  });
  const [entry, setEntry] = useState<EntryStep | 'shared' | 'district'>(
    initial.center ? 'shared' : districtCondition ? 'district' : 'wait',
  );

  /** 좁힌 지역의 중심을 구했으면 거기서 열고, 못 구했으면 평소 순서(현재 위치 → 시청·도청)로 넘어간다. */
  if (entry === 'district' && !district.isPending) {
    if (district.data) {
      setEntry('shared');
      setSearch({ center: district.data.center, radius: initial.radius });
      setSource('district');
    } else {
      setEntry('wait');
    }
  }
  const hasResumed = useRef(false);

  /** 세션·동의 상태가 권한보다 늦게 오면 그때 다시 판단한다(locationEntryStep이 기다리라고 하는 동안은 조회하지 않는다). */
  if (entry === 'wait') {
    const step = locationEntryStep({ access, permission: geo.permission });
    /** 현재 위치를 안 쓸 때는 어림한 위치를 받을 때까지 기다려 지역 중심을 먼저 조회하지 않는다. */
    if (step === 'locate' || (step !== 'wait' && !approx.isPending)) {
      setEntry(step);
      if (step !== 'locate') {
        showFallbackIfEmpty();
        setNotice(step === 'denied' ? 'denied' : 'deferred');
      }
    }
  }

  const afterLoss = searchAfterLocationLoss({
    access: knownAccess,
    source,
    search,
    fallback: fallbackCenter,
  });
  if (afterLoss) {
    setSearch(afterLoss.search);
    setSource(afterLoss.source);
  }

  function moveTo(center: LatLng, nextSource: CenterSource) {
    setSearch({ center, radius });
    setSource(nextSource);
  }

  /** 위치를 못 쓰면 이미 보고 있던 곳을 그대로 두고, 아직 아무것도 없으면 지역 중심을 보여 준다. */
  function showFallbackIfEmpty() {
    setSearch(
      (current) =>
        current ?? { center: fallbackCenter, radius: initial.radius },
    );
  }

  async function locate() {
    const result = await geo.locate();
    if (!result) return;
    if (result.status === 'located') {
      moveTo(result.position, 'location');
      setNotice(null);
      /** 이용 기록은 검색과 따로 한 번만 보낸다. 실패해도 검색은 그대로 두고 다시 보내지 않는다. */
      recordUsage();
      return;
    }
    setNotice(result.status);
    showFallbackIfEmpty();
  }

  /** 로그인하지 않았으면 로그인 창, 동의가 없으면 동의 창, 둘 다 있으면 위치를 찾는다(권한을 묻지 않았으면 브라우저가 묻는다). */
  function continueLocation() {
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

  /** 브라우저가 이미 거부했으면 로그인·동의를 해도 소용없으니 권한을 바꾸는 방법부터 알린다. */
  function requestLocation() {
    if (geo.permission === 'denied') setNotice('denied');
    else continueLocation();
  }

  const locateOnEntry = useEffectEvent(() => void locate());
  useEffect(() => {
    if (entry === 'locate') locateOnEntry();
  }, [entry]);

  /** 로그인하고(또는 약관을 보고) 같은 화면으로 돌아왔으면 누르던 "내 위치 사용"을 한 번 이어 한다. */
  const resumeOnce = useEffectEvent(() => {
    if (hasResumed.current || entry === 'wait' || entry === 'district') return;
    if (access === null || access === 'signedOut') return;
    hasResumed.current = true;
    if (takePendingLocation(currentPath()) && entry !== 'locate')
      continueLocation();
  });
  useEffect(() => resumeOnce(), [access, entry]);

  /** 고른 병원(h)·분야(field)는 화면이 따로 바꾸므로 지금 주소의 값을 그대로 둔다. */
  function replaceUrl(center: LatLng | null, nextRadius: RadiusOption) {
    const current = parseMapParams(
      Object.fromEntries(new URLSearchParams(window.location.search)),
    );
    const query = buildMapQuery({
      ...initial,
      center,
      radius: nextRadius,
      hospital: current.hospital,
      field: current.field,
    });
    window.history.replaceState(
      window.history.state,
      '',
      query ? `/map?${query}` : '/map',
    );
  }

  return {
    search,
    /** 지금 검색 중심이 어디서 왔는지(내 위치·지도 이동·공유 주소·지역 중심). */
    source,
    /** 지역 중심 대신 접속 주소로 어림한 위치를 보고 있다. */
    isApproxCenter: source === 'fallback' && approx.data != null,
    radius,
    /** source가 district일 때 그 시·군·구 이름. */
    districtName: district.data?.name ?? null,
    /** 내 위치를 쓰려면 먼저 풀어야 할 것. 누르기 전에 알려 준다. */
    locationHint:
      geo.permission === 'denied'
        ? ('denied' as const)
        : access === 'signedOut'
          ? ('login' as const)
          : ('none' as const),
    notice,
    dismissNotice: () => setNotice(null),
    userPosition: visiblePosition(
      knownAccess,
      geo.location.status === 'located' ? geo.location.position : null,
    ),
    isLocating: geo.location.status === 'locating',
    /** 로그인·동의 상태를 확인하는 동안은 "내 위치 사용"을 눌러도 할 일을 정할 수 없어 불러오는 중으로 보인다. */
    isCheckingAccess: access === null,
    requestLocation,
    consent,
    setMapCenter,
    canSearchHere:
      search !== null &&
      mapCenter !== null &&
      hasMovedAway(search.center, mapCenter, radius),
    searchHere: () => {
      if (!mapCenter) return;
      const center = roundLatLng(clampToKorea(mapCenter));
      moveTo(center, 'area');
      setNotice(null);
      replaceUrl(center, radius);
    },
    changeRadius: (next: RadiusOption) => {
      if (!search) return;
      setSearch({ center: search.center, radius: next });
      const isShared = source === 'url' || source === 'area';
      replaceUrl(isShared ? search.center : null, next);
    },
  };
}
