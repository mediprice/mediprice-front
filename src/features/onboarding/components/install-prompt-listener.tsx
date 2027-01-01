'use client';

import { useEffect } from 'react';

import { listenForInstallPrompt } from '@/features/onboarding/install-prompt';

/** 셸에 두어 어느 화면에서 와도 설치 제안 이벤트를 놓치지 않고, 서비스 워커(public/sw.js)도 여기서 등록한다. */
export function InstallPromptListener() {
  useEffect(() => listenForInstallPrompt(), []);
  useEffect(() => {
    /** 개발 서버에서는 캐시가 수정한 코드를 가리지 않게 등록하지 않는다. */
    if (process.env.NODE_ENV !== 'production') return;
    /** 등록에 실패해도 오프라인 안내와 정적 파일 캐시만 없을 뿐 화면은 그대로 쓸 수 있어 알리지 않는다. */
    void navigator.serviceWorker?.register('/sw.js').catch(() => {});
  }, []);
  return null;
}
