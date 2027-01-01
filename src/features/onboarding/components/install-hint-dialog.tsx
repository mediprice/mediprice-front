'use client';

import { Share } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import {
  dismissInstallHint,
  type InstallHintKind,
} from '@/features/onboarding/install-hint';
import { installPrompt } from '@/features/onboarding/install-prompt';

/** 안드로이드는 설치 버튼, iOS는 공유 메뉴 안내 문구를 보여 준다. */
export function InstallHintDialog({
  kind,
  onClose,
}: {
  kind: InstallHintKind;
  onClose: () => void;
}) {
  const t = useTranslations('home.tour.install');
  const close = () => {
    dismissInstallHint();
    onClose();
  };
  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-labelledby="install-hint-title"
      className="fixed inset-x-3 bottom-[calc(var(--spacing-tab-bar)+env(safe-area-inset-bottom,0px)+0.75rem)] z-(--z-overlay) flex flex-col gap-3 rounded-xl bg-bg p-4 shadow-float lg:right-6 lg:bottom-6 lg:left-auto lg:w-96"
    >
      <p id="install-hint-title" className="text-subheading">
        {t('title')}
      </p>
      <p className="text-body-sm text-text-secondary">
        {kind === 'ios' ? (
          <>
            <Share aria-hidden="true" className="mr-1 inline size-4" />
            {t('ios')}
          </>
        ) : (
          t('android')
        )}
      </p>
      <div className="flex gap-2">
        <Button variant="neutral" size="md" className="flex-1" onClick={close}>
          {t('later')}
        </Button>
        {kind === 'prompt' && (
          <Button
            size="md"
            className="flex-1"
            onClick={() => {
              void installPrompt.show();
              close();
            }}
          >
            {t('install')}
          </Button>
        )}
      </div>
    </div>
  );
}
