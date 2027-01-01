type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
};

let deferred: InstallPromptEvent | null = null;

function isInstallPromptEvent(event: Event): event is InstallPromptEvent {
  return 'prompt' in event && typeof event.prompt === 'function';
}

/** 안드로이드 크롬의 설치 제안 이벤트를 잡아 두었다가, 안내에서 사용자가 누를 때 띄운다. */
export function listenForInstallPrompt() {
  const handle = (event: Event) => {
    if (!isInstallPromptEvent(event)) return;
    event.preventDefault();
    deferred = event;
  };
  window.addEventListener('beforeinstallprompt', handle);
  return () => window.removeEventListener('beforeinstallprompt', handle);
}

export const installPrompt = {
  has: () => deferred !== null,
  /** 이벤트는 한 번만 쓸 수 있어 띄우기 전에 비운다. */
  show: async () => {
    const event = deferred;
    deferred = null;
    await event?.prompt();
  },
};
