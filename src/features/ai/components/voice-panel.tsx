'use client';

import { X } from 'lucide-react';
import { useFormatter, useTranslations } from 'next-intl';
import { useEffect, useId, useRef } from 'react';

import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
  MAX_RECORDING_SECONDS,
  type VoiceState,
} from '@/features/ai/voice-state';

import { VoiceActions } from './voice-actions';
import { VoiceConfirm } from './voice-confirm';
import { VoiceWave } from './voice-wave';

type VoicePanelProps = {
  state: Exclude<VoiceState, { phase: 'off' }>;
  elapsed: number;
  onFinish: () => void;
  onCancel: () => void;
  onRetry: () => void;
  onRerecord: () => void;
  onSend: (text: string) => void;
  onTypeInstead: () => void;
};

/** 입력창 자리에 열리는 음성 입력이고, 글로 바꾼 내용은 확인 단계에서 고친 뒤에만 보낸다. */
export function VoicePanel(props: VoicePanelProps) {
  const { state, onCancel } = props;
  const t = useTranslations('ai.voice');
  const tActions = useTranslations('common.actions');
  const titleId = useId();
  const titleRef = useRef<HTMLHeadingElement>(null);
  const title =
    state.phase === 'error'
      ? t(`error.${state.error}.title`)
      : t(`${state.phase}.title`);

  useEffect(() => {
    titleRef.current?.focus({ preventScroll: true });
  }, [state.phase]);

  return (
    <section
      aria-labelledby={titleId}
      className="flex flex-col gap-4 rounded-t-3xl bg-bg pt-2 px-page pb-4 shadow-sheet lg:mx-8 lg:mb-7 lg:rounded-xl lg:p-5 lg:px-5 lg:shadow-none"
    >
      <span
        aria-hidden="true"
        className="mx-auto h-1 w-10 shrink-0 rounded-full bg-border-strong/50 lg:hidden"
      />
      <div className="flex items-start justify-between gap-2">
        <h2
          id={titleId}
          ref={titleRef}
          tabIndex={-1}
          aria-live="polite"
          className="pt-2.5 text-subheading outline-none"
        >
          {title}
        </h2>
        <Button
          variant="ghost"
          size="icon"
          aria-label={tActions('close')}
          onClick={onCancel}
          className="-mr-2 text-text-secondary"
        >
          <X aria-hidden="true" />
        </Button>
      </div>
      <PanelBody {...props} />
      <p className="text-caption text-text-tertiary">{t('note')}</p>
    </section>
  );
}

function PanelBody({
  state,
  elapsed,
  onFinish,
  onCancel,
  onRetry,
  onRerecord,
  onSend,
  onTypeInstead,
}: VoicePanelProps) {
  const t = useTranslations('ai.voice');
  const tActions = useTranslations('common.actions');
  const format = useFormatter();
  const clock = (total: number) =>
    t('clock', {
      minutes: Math.floor(total / 60),
      seconds: format.number(total % 60, { minimumIntegerDigits: 2 }),
    });
  const cancel = (
    <Button variant="neutral" size="md" onClick={onCancel}>
      {tActions('cancel')}
    </Button>
  );

  switch (state.phase) {
    case 'ready':
    case 'recording':
      return (
        <>
          <div className="flex flex-col gap-3">
            <VoiceWave isActive={state.phase === 'recording'} />
            {state.phase === 'recording' && state.interim && (
              <p className="text-body text-text-primary">{state.interim}</p>
            )}
            <p className="flex justify-between gap-2 text-body-sm text-text-secondary">
              <span>{t(`${state.phase}.status`)}</span>
              <span
                className="tabular-nums"
                aria-label={t('timerLabel', {
                  seconds: elapsed,
                  limit: MAX_RECORDING_SECONDS,
                })}
              >
                {t('timer', {
                  elapsed: clock(elapsed),
                  limit: clock(MAX_RECORDING_SECONDS),
                })}
              </span>
            </p>
          </div>
          <VoiceActions>
            {cancel}
            {state.phase === 'recording' && (
              <Button size="md" onClick={onFinish}>
                {t('recording.done')}
              </Button>
            )}
          </VoiceActions>
        </>
      );
    case 'transcribing':
      return (
        <>
          <div
            role="status"
            className="flex flex-col gap-2.5 rounded-lg border border-border-strong p-4"
          >
            <Skeleton className="h-3.5 w-full" />
            <Skeleton className="h-3.5 w-full" />
            <Skeleton className="h-3.5 w-2/3" />
            <p className="text-body-sm text-text-secondary">
              {t('transcribing.status')}
            </p>
          </div>
          <VoiceActions>{cancel}</VoiceActions>
        </>
      );
    case 'confirm':
      return (
        <VoiceConfirm
          key={state.text}
          text={state.text}
          onRerecord={onRerecord}
          onSend={onSend}
        />
      );
    case 'error':
      return (
        <>
          <p className="text-body text-text-secondary">
            {t(`error.${state.error}.body`)}
          </p>
          <VoiceActions>
            <Button variant="tint" size="md" onClick={onTypeInstead}>
              {t('typeInstead')}
            </Button>
            <Button size="md" onClick={onRetry}>
              {t(`error.${state.error}.action`)}
            </Button>
          </VoiceActions>
        </>
      );
  }
}
