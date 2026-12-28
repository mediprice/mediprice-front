import { onlineManager } from '@tanstack/react-query';
import { afterEach, describe, expect, it } from 'vitest';

import { requireOnline } from './require-online';
import { useToastStore } from './toast-store';

afterEach(() => {
  onlineManager.setOnline(true);
  const toast = useToastStore.getState().toast;
  if (toast) useToastStore.getState().dismiss(toast.id);
});

describe('requireOnline', () => {
  it('연결돼 있으면 알리지 않고 통과시킨다', () => {
    expect(requireOnline('연결 확인')).toBe(true);
    expect(useToastStore.getState().toast).toBeNull();
  });

  it('끊겼으면 막고 알린다', () => {
    onlineManager.setOnline(false);
    expect(requireOnline('연결 확인')).toBe(false);
    expect(useToastStore.getState().toast?.text).toBe('연결 확인');
  });
});
