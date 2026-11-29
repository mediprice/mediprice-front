'use client';

import { useEffect } from 'react';

import { listenForInstallPrompt } from '@/features/onboarding/install-prompt';

/** 셸에 두어 어느 화면에서 와도 설치 제안 이벤트를 놓치지 않는다. 화면에는 아무것도 그리지 않는다. */
export function InstallPromptListener() {
  useEffect(() => listenForInstallPrompt(), []);
  return null;
}
