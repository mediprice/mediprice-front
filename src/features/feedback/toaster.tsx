'use client';

import { WifiOff, X } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useLayoutEffect, useRef, useState } from 'react';

import { useIsOnline } from './connection-banner';
import { useToastStore } from './toast-store';

/**
 * 화면 아래에 붙은 바(탭바·비교함·병원 상세의 하단 버튼)가 차지한 높이. 바마다 높이를 알릴 필요 없이 화면 아래쪽 가운데를
 * 짚어 고정된 요소를 찾고, 바가 위아래로 겹쳐 있으면 그 위를 다시 짚는다. 시트·대화상자는 알림보다 아래 층이라 세지 않는다.
 */
function coveredBottom(self: Element | null) {
  let top = window.innerHeight;
  for (let i = 0; i < 3; i++) {
    const bar = document
      .elementsFromPoint(window.innerWidth / 2, top - 30)
      .flatMap((hit) => {
        for (let el: Element | null = hit; el; el = el.parentElement) {
          if (self?.contains(el) || el.matches('[role=dialog]')) return [];
          if (getComputedStyle(el).position === 'fixed') return [el];
        }
        return [];
      })[0];
    if (!bar) break;
    top = bar.getBoundingClientRect().top;
  }
  return Math.round(window.innerHeight - top);
}

/** 한 줄이면 알약, 두 줄이면 둥근 상자로 보이는 반지름(한 줄 높이의 절반 이상). */
const SURFACE =
  'pointer-events-auto rounded-3xl bg-text-primary text-body-sm text-on-primary shadow-float transition-[opacity,translate] duration-200 ease-enter starting:translate-y-2 starting:opacity-0';

/**
 * 결과 알림과 연결 끊김 알약. 화면 아래에 붙은 바 바로 위(없으면 화면 아래)에 뜬다. 낭독기에는 role=status로 한 번 읽힌다.
 * 포커스를 옮기지 않아 하던 일을 방해하지 않고, 가리키거나 포커스가 있는 동안에는 사라지지 않는다.
 */
export function Toaster() {
  const t = useTranslations('common');
  const toast = useToastStore((state) => state.toast);
  const dismiss = useToastStore((state) => state.dismiss);
  const pause = useToastStore((state) => state.pause);
  const resume = useToastStore((state) => state.resume);
  const isOnline = useIsOnline();
  const pathname = usePathname();
  const ref = useRef<HTMLDivElement>(null);
  const [covered, setCovered] = useState(0);
  const isShown = toast !== null || !isOnline;

  useLayoutEffect(() => {
    if (!isShown) return;
    const measure = () => setCovered(coveredBottom(ref.current));
    measure();
    /** 같은 누름으로 비교함이 함께 나타나는 경우를 다음 프레임에 한 번 더 잰다. */
    const frame = requestAnimationFrame(measure);
    window.addEventListener('resize', measure);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', measure);
    };
  }, [isShown, toast?.id, pathname]);

  return (
    <div
      ref={ref}
      role="status"
      aria-live="polite"
      style={
        covered > 0 ? { bottom: `calc(${covered}px + 0.75rem)` } : undefined
      }
      className="pointer-events-none fixed inset-x-0 bottom-[calc(env(safe-area-inset-bottom,0px)+0.75rem)] z-(--z-toast) flex flex-col items-center gap-2 px-page lg:bottom-8"
    >
      {toast && (
        <div
          key={toast.id}
          onPointerEnter={pause}
          onPointerLeave={resume}
          onFocus={pause}
          onBlur={resume}
          className={`${SURFACE} flex max-w-md min-w-0 items-center pl-5`}
        >
          <p className="min-w-0 flex-1 py-3 pr-2 text-pretty">{toast.text}</p>
          {toast.action && (
            <button
              type="button"
              onClick={() => {
                toast.action?.onClick();
                dismiss(toast.id);
              }}
              className="min-h-11 shrink-0 rounded-full px-3 text-label-bold text-on-primary underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-focus-ring-inverse"
            >
              {toast.action.label}
            </button>
          )}
          <button
            type="button"
            aria-label={t('actions.close')}
            onClick={() => dismiss(toast.id)}
            className="flex size-11 shrink-0 items-center justify-center rounded-full text-on-primary/80 hover:text-on-primary focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-focus-ring-inverse"
          >
            <X aria-hidden="true" className="size-4" />
          </button>
        </div>
      )}
      {!isOnline && (
        /** 시트·대화상자가 열린 동안에는 그 맨 아래 줄을 가리지 않게 숨긴다. */
        <p
          className={`${SURFACE} flex min-h-11 items-center gap-2 px-5 py-2 [body:has([role=dialog])_&]:hidden`}
        >
          <WifiOff aria-hidden="true" className="size-4 shrink-0" />
          {t('connection.offline')}
        </p>
      )}
    </div>
  );
}
