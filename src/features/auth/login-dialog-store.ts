import { create } from 'zustand';

/** 다이얼로그 설명 문구를 고른다(auth.loginDialog.reason.*). */
export type LoginReason =
  | 'general'
  | 'favorite'
  | 'history'
  | 'review'
  | 'medicalProfile'
  | 'myReviews'
  | 'account'
  | 'ai'
  | 'location'
  | 'expired';

type LoginDialogState = {
  isOpen: boolean;
  reason: LoginReason;
  /** 없으면 연 순간의 현재 경로로 돌아온다. */
  returnTo: string | null;
  /** Trigger 없이 열어 Radix가 포커스를 돌려주지 않으므로, 닫을 때 돌려줄 요소를 기억한다. */
  opener: HTMLElement | null;
};

const useLoginDialogStore = create<LoginDialogState>(() => ({
  isOpen: false,
  reason: 'general',
  returnTo: null,
  opener: null,
}));

/** 다이얼로그는 셸 레이아웃의 AuthDialogs가 하나만 렌더하므로 어디서든 스토어로 연다. */
export function openLoginDialog({
  reason = 'general',
  returnTo = null,
}: { reason?: LoginReason; returnTo?: string | null } = {}) {
  const opener =
    document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null;
  useLoginDialogStore.setState({ isOpen: true, reason, returnTo, opener });
}

export function closeLoginDialog() {
  useLoginDialogStore.setState({ isOpen: false });
}

export function useLoginDialogState() {
  return useLoginDialogStore();
}
