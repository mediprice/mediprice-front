'use client';

import { Share, Sparkles } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import { createPortal } from 'react-dom';

import { Button } from '@/components/ui/button';
import { queueAsk } from '@/features/ai/queued-ask';
import {
  INSTALL_HINT_DISMISSED_KEY,
  type InstallHintKind,
  installHintKind,
} from '@/features/onboarding/install-hint';
import { installPrompt } from '@/features/onboarding/install-prompt';
import {
  markTourSeen,
  readTourSeen,
  shouldShowTour,
  TOUR_STEPS,
  type TourStep,
} from '@/features/onboarding/tour';
import { useMediaQuery } from '@/lib/use-media-query';

type Rect = { top: number; left: number; width: number; height: number };

const PAD = 8;
const noSubscribe = () => () => {};

function targetOf(step: TourStep) {
  const name = step === 'try' ? 'ask' : step;
  return document.querySelector<HTMLElement>(`[data-tour="${name}"]`);
}

function readDismissed() {
  try {
    return localStorage.getItem(INSTALL_HINT_DISMISSED_KEY) === '1';
  } catch {
    return true;
  }
}

/** 지금 기기에서 보여 줄 홈 화면 추가 안내의 종류. */
function currentInstallHint() {
  return installHintKind({
    standalone: window.matchMedia('(display-mode: standalone)').matches,
    hasPromptEvent: installPrompt.has(),
    isIos: /iPhone|iPad|iPod/i.test(navigator.userAgent),
    dismissed: readDismissed(),
  });
}

/** 마지막에 한 번 띄우는 홈 화면 추가 안내. 안드로이드는 설치 버튼, iOS는 공유 메뉴 안내 문구다. */
function InstallHint({
  kind,
  onClose,
}: {
  kind: InstallHintKind;
  onClose: () => void;
}) {
  const t = useTranslations('home.tour.install');
  const close = () => {
    try {
      localStorage.setItem(INSTALL_HINT_DISMISSED_KEY, '1');
    } catch {}
    onClose();
  };
  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-labelledby="install-hint-title"
      className="fixed inset-x-3 bottom-[calc(var(--spacing-tab-bar)+0.75rem)] z-(--z-overlay) flex flex-col gap-3 rounded-xl bg-bg p-4 shadow-float"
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

/**
 * 모바일 첫 방문 안내. 실제 홈 위에 어두운 막을 깔고 증상 상자 → 위치 → 분야를 차례로 밝혀 짚은 뒤,
 * 마지막에 "어디 한번 찾아볼까요?"로 예시 증상을 직접 보내 보게 한다. 끝나거나 건너뛰면 홈 화면 추가를 한 번 안내한다.
 */
export function HomeTour() {
  const t = useTranslations('home.tour');
  const router = useRouter();
  const searchParams = useSearchParams();
  const isMobile = useMediaQuery('(max-width: 63.99rem)');
  const isHydrated = useSyncExternalStore(
    noSubscribe,
    () => true,
    () => false,
  );
  const forced = searchParams.get('tour') === '1';
  const [stepIndex, setStepIndex] = useState<number | null>(null);
  const [hint, setHint] = useState<InstallHintKind | null>(null);
  const [rect, setRect] = useState<Rect | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const hasDecided = useRef(false);

  /** 하이드레이션 뒤 한 번만 정한다(서버 HTML에는 안내가 없다). */
  useEffect(() => {
    if (!isHydrated || hasDecided.current) return;
    hasDecided.current = true;
    if (shouldShowTour({ isMobile, seen: readTourSeen(), forced })) {
      queueMicrotask(() => setStepIndex(0));
    }
  }, [isHydrated, isMobile, forced]);

  const step = stepIndex === null ? null : TOUR_STEPS[stepIndex];

  const measure = useCallback(() => {
    if (!step) return;
    const target = targetOf(step);
    if (!target) return;
    const box = target.getBoundingClientRect();
    setRect({
      top: box.top - PAD,
      left: box.left - PAD,
      width: box.width + PAD * 2,
      height: box.height + PAD * 2,
    });
  }, [step]);

  useLayoutEffect(() => {
    if (!step) return;
    targetOf(step)?.scrollIntoView({ block: 'nearest' });
    /** 스크롤이 끝난 다음 그리기에서 잰다. */
    const timer = window.setTimeout(measure, 50);
    /** 글꼴·하이드레이션으로 배치가 늦게 바뀌어도 따라가도록 대상과 문서 크기 변화를 지켜본다. */
    const observer = new ResizeObserver(() => measure());
    const target = targetOf(step);
    if (target) observer.observe(target);
    observer.observe(document.body);
    cardRef.current?.focus();
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', measure, { passive: true });
    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', measure);
    };
  }, [step, measure]);

  const finish = useCallback(() => {
    markTourSeen();
    setStepIndex(null);
    setRect(null);
    if (forced) router.replace('/');
    setHint(currentInstallHint());
  }, [forced, router]);

  useEffect(() => {
    if (!step) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') finish();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [step, finish]);

  if (hint) {
    return createPortal(
      <InstallHint kind={hint} onClose={() => setHint(null)} />,
      document.body,
    );
  }
  if (!step || stepIndex === null) return null;

  const isLast = stepIndex === TOUR_STEPS.length - 1;
  /** 대상 아래나 위에 카드가 들어갈 자리가 없으면(큰 상자) 화면 아래쪽에 고정해 대상 일부를 덮는다. */
  const CARD_SPACE = 200;
  const spaceBelow = rect
    ? window.innerHeight - (rect.top + rect.height) - 12
    : 0;
  const spaceAbove = rect ? rect.top - 12 : 0;
  const cardStyle =
    rect && spaceBelow >= CARD_SPACE
      ? { top: rect.top + rect.height + 12 }
      : rect && spaceAbove >= CARD_SPACE
        ? { bottom: window.innerHeight - rect.top + 12 }
        : { bottom: 'calc(var(--spacing-tab-bar) + 0.75rem)' };
  /** 바깥 요소의 transform이 fixed의 기준을 바꾸지 않도록 body에 그린다. */
  return createPortal(
    <div className="fixed inset-0 z-(--z-overlay)">
      {/** 대상만 밝히는 구멍. 나머지는 어둡게 덮고 누를 수 없게 막는다. */}
      <div
        aria-hidden="true"
        className="pointer-events-auto absolute rounded-2xl transition-[top,left,width,height] duration-200 ease-standard motion-reduce:transition-none"
        style={
          rect
            ? {
                ...rect,
                boxShadow:
                  '0 0 0 2px var(--color-bg), 0 0 0 9999px var(--color-overlay)',
              }
            : { inset: 0, background: 'var(--color-overlay)' }
        }
      />
      <div
        ref={cardRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="tour-title"
        aria-describedby="tour-body"
        tabIndex={-1}
        className="absolute inset-x-4 flex flex-col gap-2 rounded-xl bg-bg p-4 shadow-float outline-none"
        style={cardStyle}
      >
        <p id="tour-title" className="text-subheading">
          {t(`steps.${step}.title`)}
        </p>
        <p id="tour-body" className="text-body-sm text-text-secondary">
          {t(`steps.${step}.body`)}
        </p>
        {isLast && (
          <p className="text-caption text-text-tertiary">{t('costHint')}</p>
        )}
        <div className="mt-1 flex items-center justify-between gap-2">
          <span className="text-caption text-text-tertiary tabular-nums">
            {t('progress', {
              current: stepIndex + 1,
              total: TOUR_STEPS.length,
            })}
          </span>
          <div className="flex gap-2">
            <Button variant="ghost" size="sm" onClick={finish}>
              {t('skip')}
            </Button>
            {isLast ? (
              <Button
                size="sm"
                onClick={() => {
                  markTourSeen();
                  queueAsk(t('tryExample'), 'send');
                  router.push('/ai');
                }}
              >
                <Sparkles aria-hidden="true" />
                {t('tryButton')}
              </Button>
            ) : (
              <Button size="sm" onClick={() => setStepIndex(stepIndex + 1)}>
                {t('next')}
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
