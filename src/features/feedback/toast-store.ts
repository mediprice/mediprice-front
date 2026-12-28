import { create } from 'zustand';

export type ToastAction = { label: string; onClick: () => void };

type Toast = {
  id: number;
  text: string;
  action?: ToastAction;
  durationMs: number;
};

type ToastState = {
  toast: Toast | null;
  show: (text: string, action?: ToastAction, durationMs?: number) => void;
  dismiss: (id: number) => void;
  /** 가리키거나 포커스가 있는 동안 사라지지 않게 멈춘다. */
  pause: () => void;
  /** 멈췄던 알림을 처음 시간만큼 다시 센다. */
  resume: () => void;
};

/** 행동 버튼이 있으면 누를 시간을 더 준다. */
const DURATION_MS = 4000;
const DURATION_WITH_ACTION_MS = 7000;

let nextId = 1;
let timer: ReturnType<typeof setTimeout> | undefined;

/** 화면 아래에 잠깐 뜨는 결과 알림 하나. 새 알림은 이전 알림을 바꾼다(쌓지 않는다). */
export const useToastStore = create<ToastState>((set, get) => ({
  toast: null,
  show: (text, action, durationMs) => {
    set({
      toast: {
        id: nextId++,
        text,
        action,
        durationMs:
          durationMs ?? (action ? DURATION_WITH_ACTION_MS : DURATION_MS),
      },
    });
    get().resume();
  },
  dismiss: (id) => {
    if (get().toast?.id !== id) return;
    clearTimeout(timer);
    set({ toast: null });
  },
  pause: () => clearTimeout(timer),
  resume: () => {
    clearTimeout(timer);
    const toast = get().toast;
    if (toast)
      timer = setTimeout(() => get().dismiss(toast.id), toast.durationMs);
  },
}));

/** 컴포넌트 밖(뮤테이션 콜백 등)에서도 부를 수 있다. `durationMs`를 주지 않으면 4초, 행동 버튼이 있으면 7초다. */
export function showToast(
  text: string,
  action?: ToastAction,
  durationMs?: number,
) {
  useToastStore.getState().show(text, action, durationMs);
}
