import { useSyncExternalStore } from 'react';
import { z } from 'zod/mini';
import { create } from 'zustand';
import {
  createJSONStorage,
  persist,
  type StateStorage,
} from 'zustand/middleware';

import { readItem, removeItem, writeItem } from '@/lib/safe-storage';

import {
  buildCompareHref,
  isNpayCode,
  isYkiho,
  MAX_COMPARE,
} from './compare-params';

export type CompareHospital = {
  ykiho: string;
  name: string;
  /** 담은 화면의 항목이고, 비교 기준 항목을 고를 때 쓴다(basketItemCode). */
  itemCode: string | null;
};

export type CompareNotice = {
  kind: 'added' | 'removed' | 'full' | 'cleared';
  name: string | null;
  count: number;
  /** 같은 알림이 이어져도 스크린 리더가 다시 읽도록 매번 바뀐다. */
  id: number;
};

type AddResult = 'added' | 'exists' | 'full';

type CompareState = {
  hospitals: CompareHospital[];
  notice: CompareNotice | null;
  add: (hospital: CompareHospital) => AddResult;
  remove: (ykiho: string) => void;
  clear: () => void;
  /** 공유받은 비교 주소로 들어왔을 때, 비교함이 비어 있으면 그 병원들로 채운다. */
  adopt: (hospitals: readonly CompareHospital[]) => void;
  /** 공유받은 비교로 비교함을 바꾼다(사용자가 고른 경우에만). */
  replaceWith: (hospitals: readonly CompareHospital[]) => void;
};

export const COMPARE_STORAGE_KEY = 'mediprice:compare';

const storedSchema = z.object({
  hospitals: z
    .array(
      z.object({
        ykiho: z.string().check(z.refine(isYkiho)),
        name: z.string().check(z.trim(), z.minLength(1), z.maxLength(200)),
        itemCode: z.nullable(z.string().check(z.refine(isNpayCode))),
      }),
    )
    .check(z.maxLength(MAX_COMPARE)),
});

/** 저장소가 막힌 브라우저에서도 persist가 붙도록(없으면 rehydrate 호출이 깨진다) 예외 없는 헬퍼로 감싼다. */
const sessionStateStorage: StateStorage = {
  getItem: (key) => readItem('session', key),
  setItem: (key, value) => writeItem('session', key, value),
  removeItem: (key) => removeItem('session', key),
};

export const useCompareStore = create<CompareState>()(
  persist(
    (set, get) => {
      const notify = (
        kind: CompareNotice['kind'],
        name: string | null,
        count: number,
      ) => ({ kind, name, count, id: (get().notice?.id ?? 0) + 1 });

      return {
        hospitals: [],
        notice: null,
        add: (hospital) => {
          const { hospitals } = get();
          if (hospitals.some((h) => h.ykiho === hospital.ykiho))
            return 'exists';
          if (hospitals.length >= MAX_COMPARE) {
            set({ notice: notify('full', hospital.name, hospitals.length) });
            return 'full';
          }
          const next = [...hospitals, hospital];
          set({
            hospitals: next,
            notice: notify('added', hospital.name, next.length),
          });
          return 'added';
        },
        remove: (ykiho) => {
          const { hospitals } = get();
          const target = hospitals.find((h) => h.ykiho === ykiho);
          if (!target) return;
          const next = hospitals.filter((h) => h.ykiho !== ykiho);
          set({
            hospitals: next,
            notice: notify('removed', target.name, next.length),
          });
        },
        clear: () => set({ hospitals: [], notice: notify('cleared', null, 0) }),
        adopt: (hospitals) => {
          if (get().hospitals.length > 0) return;
          set({ hospitals: hospitals.slice(0, MAX_COMPARE) });
        },
        replaceWith: (hospitals) =>
          set({ hospitals: hospitals.slice(0, MAX_COMPARE) }),
      };
    },
    {
      name: COMPARE_STORAGE_KEY,
      version: 1,
      storage: createJSONStorage(() => sessionStateStorage),
      partialize: (state) => ({ hospitals: state.hospitals }),
      /** 저장소 값은 다른 버전이나 사용자가 고친 값일 수 있어 검증하고, 틀리면 빈 비교함으로 시작한다. */
      merge: (persisted, current) => {
        const parsed = storedSchema.safeParse(persisted);
        if (!parsed.success) return current;
        const seen = new Set<string>();
        const hospitals = parsed.data.hospitals.filter((h) => {
          if (seen.has(h.ykiho)) return false;
          seen.add(h.ykiho);
          return true;
        });
        return { ...current, hospitals };
      },
      /** 서버 렌더링 결과(빈 비교함)와 맞추려고 하이드레이션 뒤에 CompareTray가 불러온다. */
      skipHydration: true,
    },
  ),
);

export function basketItemCodes(hospitals: readonly CompareHospital[]) {
  return [
    ...new Set(hospitals.flatMap((h) => (h.itemCode ? [h.itemCode] : []))),
  ];
}

/** 가장 많이 담긴 항목(같은 수면 나중 것)을 고르고, 항목 없이 담은 병원은 무시해 가격 비교가 사라지지 않게 한다. */
export function basketItemCode(hospitals: readonly CompareHospital[]) {
  const counts = new Map<string, number>();
  let best: string | null = null;
  let bestCount = 0;
  for (const { itemCode } of hospitals) {
    if (!itemCode) continue;
    const count = (counts.get(itemCode) ?? 0) + 1;
    counts.set(itemCode, count);
    if (count >= bestCount) {
      best = itemCode;
      bestCount = count;
    }
  }
  return best;
}

export function buildBasketHref(hospitals: readonly CompareHospital[]) {
  return buildCompareHref(
    hospitals.map((h) => h.ykiho),
    basketItemCode(hospitals),
  );
}

/** 서버 렌더링과 첫 렌더는 false다. */
export function useCompareHydrated() {
  return useSyncExternalStore(
    (onChange) => useCompareStore.persist.onFinishHydration(onChange),
    () => useCompareStore.persist.hasHydrated(),
    () => false,
  );
}
