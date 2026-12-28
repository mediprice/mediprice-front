'use client';

import { Check, Share2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useRef, useState } from 'react';

import { Button } from '@/components/ui/button';
import { showToast } from '@/features/feedback/toast-store';

import { shareLink, shareUrl } from './share-link';

/** 지금 화면의 주소를 공유한다. 미리보기 제목은 화면 제목(document.title)을 쓴다. */
export function ShareButton({
  dropParams,
  className,
}: {
  /** 받은 사람에게 의미 없는 파라미터. */
  dropParams?: readonly string[];
  className?: string;
}) {
  const t = useTranslations('common.share');
  const [isCopied, setIsCopied] = useState(false);

  /** 공유 창이 떠 있는 동안의 누름은 무시한다. 겹쳐 부르면 브라우저가 거절해 복사까지 같이 일어난다. */
  const isSharing = useRef(false);

  async function share() {
    if (isSharing.current) return;
    isSharing.current = true;
    const result = await shareLink({
      title: document.title,
      url: shareUrl(window.location.href, dropParams),
    }).finally(() => {
      isSharing.current = false;
    });
    if (result === 'failed') showToast(t('failed'));
    if (result !== 'copied') return;
    setIsCopied(true);
    window.setTimeout(() => setIsCopied(false), 2500);
  }

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        className={className}
        onClick={() => void share()}
      >
        {isCopied ? (
          <Check aria-hidden="true" />
        ) : (
          <Share2 aria-hidden="true" />
        )}
        {isCopied ? t('copied') : t('label')}
      </Button>
      <span role="status" className="sr-only">
        {isCopied ? t('copiedAnnounce') : ''}
      </span>
    </>
  );
}
