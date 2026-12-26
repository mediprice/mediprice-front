import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { showToast, useToastStore } from './toast-store';

const current = () => useToastStore.getState().toast;

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  useToastStore.setState({ toast: null });
  vi.useRealTimers();
});

describe('toast-store', () => {
  it('4초 뒤 사라지고, 행동 버튼이 있으면 7초를 준다', () => {
    showToast('저장했어요.');
    vi.advanceTimersByTime(3999);
    expect(current()).not.toBeNull();
    vi.advanceTimersByTime(1);
    expect(current()).toBeNull();

    showToast('지웠어요.', { label: '되돌리기', onClick: () => {} });
    vi.advanceTimersByTime(6999);
    expect(current()).not.toBeNull();
    vi.advanceTimersByTime(1);
    expect(current()).toBeNull();
  });

  it('멈춘 동안에는 사라지지 않고, 다시 세면 처음 시간만큼 기다린다', () => {
    showToast('저장했어요.');
    vi.advanceTimersByTime(3000);
    useToastStore.getState().pause();
    vi.advanceTimersByTime(60_000);
    expect(current()).not.toBeNull();
    useToastStore.getState().resume();
    vi.advanceTimersByTime(3999);
    expect(current()).not.toBeNull();
    vi.advanceTimersByTime(1);
    expect(current()).toBeNull();
  });

  it('새 알림은 이전 알림을 바꾸고, 이전 알림의 타이머가 새 알림을 지우지 않는다', () => {
    showToast('첫째');
    vi.advanceTimersByTime(3000);
    showToast('둘째', undefined, 2000);
    expect(current()?.text).toBe('둘째');
    vi.advanceTimersByTime(1999);
    expect(current()?.text).toBe('둘째');
    vi.advanceTimersByTime(1);
    expect(current()).toBeNull();
  });
});
