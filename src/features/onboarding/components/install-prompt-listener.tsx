'use client';

import { useEffect } from 'react';

import { listenForInstallPrompt } from '@/features/onboarding/install-prompt';

/** 셸에 두어 어느 화면에서 와도 설치 제안 이벤트를 놓치지 않고, 서비스 워커(public/sw.js)도 여기서 등록한다. */
export function InstallPromptListener() {
  useEffect(() => listenForInstallPrompt(), []);
  useEffect(() => {
    /** 개발 서버에서는 캐시가 수정한 코드를 가리지 않게 등록하지 않는다. */
    if (process.env.NODE_ENV !== 'production') return;
    void navigator.serviceWorker?.register('/sw.js').catch(() => {});
  }, []);
  return null;
}
