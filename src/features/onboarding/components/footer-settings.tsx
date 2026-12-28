'use client';

import { Download, Moon, Sun } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import {
  type InstallGuide,
  installGuide,
} from '@/features/onboarding/install-hint';
import { installPrompt } from '@/features/onboarding/install-prompt';

const ITEM_CLASS =
  'inline-flex min-h-11 items-center gap-1.5 rounded-md text-left text-label text-text-secondary sm:whitespace-nowrap hover:text-text-primary hover:underline lg:min-h-9';

/** 푸터의 화면 모드 전환과 앱 설치. 지금 모드는 html의 data-theme에 있고, 버튼 글자는 CSS로 바꿔 서버 렌더와 어긋나지 않게 한다. */
export function FooterSettings() {
  const t = useTranslations('common.footer.settings');
  const [guide, setGuide] = useState<Exclude<InstallGuide, 'prompt'> | null>(
    null,
  );

  const toggleTheme = () => {
    const root = document.documentElement;
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    const system = window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light';
    try {
      /** 기기 설정과 같아지면 고른 값을 지워, 그 뒤로는 다시 기기 설정을 따라간다. */
      if (next === system) localStorage.removeItem('mediprice:theme');
      else localStorage.setItem('mediprice:theme', next);
    } catch {}
  };

  /** 설치 창을 띄울 수 있는 브라우저면 바로 띄우고, 코드로 설치할 수 없는 브라우저면 그 브라우저에서 누를 곳을 알려 준다. */
  const install = () => {
    const kind = installGuide({
      userAgent: navigator.userAgent,
      maxTouchPoints: navigator.maxTouchPoints,
      hasPromptEvent: installPrompt.has(),
    });
    if (kind === 'prompt') void installPrompt.show();
    else setGuide(kind);
  };

  return (
    <>
      <li>
        <button type="button" onClick={toggleTheme} className={ITEM_CLASS}>
          <Moon aria-hidden="true" className="size-4 dark:hidden" />
          <span className="dark:hidden">{t('dark')}</span>
          <Sun aria-hidden="true" className="hidden size-4 dark:block" />
          <span className="hidden dark:inline">{t('light')}</span>
        </button>
      </li>
      {/** 이미 홈 화면 앱으로 열었으면 설치할 필요가 없다. */}
      <li className="[@media(display-mode:standalone)]:hidden">
        <button type="button" onClick={install} className={ITEM_CLASS}>
          <Download aria-hidden="true" className="size-4" />
          {t('install')}
        </button>
        <p
          aria-live="polite"
          className="max-w-48 text-caption text-text-tertiary"
        >
          {guide && t(`installGuide.${guide}`)}
        </p>
      </li>
    </>
  );
}
