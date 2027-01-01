'use client';

import { useTranslations } from 'next-intl';
import {
  type FocusEvent,
  type MouseEvent,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';

import { PageContainer } from '@/components/layout/page-container';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import {
  canSend,
  dailyRemaining,
  type DailyScope,
  isOverDailyLimit,
  shouldConfirmRestart,
  shouldDiscardFor,
} from '@/features/ai/conversation';
import {
  conversationStore,
  restoreConversation,
  restoredState,
  useConversation,
} from '@/features/ai/conversation-store';
import { takeQueuedAsk } from '@/features/ai/queued-ask';
import { AI_DAILY_LIMIT } from '@/features/ai/usage-limits';
import { useAiNotice } from '@/features/ai/use-ai-notice';
import { useLogPin } from '@/features/ai/use-log-pin';
import { useSendWithLocation } from '@/features/ai/use-send-with-location';
import { useVoiceInput } from '@/features/ai/use-voice-input';
import { useSession } from '@/features/auth/use-session';
import { useKstDate } from '@/lib/use-kst-date';
import { cn } from '@/lib/utils';

import { AiNoticeDialog } from './ai-notice-dialog';
import { AiSideRail } from './ai-side-rail';
import { ChatHeader } from './chat-header';
import { ChatLog } from './chat-log';
import { Composer } from './composer';
import { EmergencyBanner } from './emergency-banner';
import type { DailyUsage } from './send-cost-hint';
import { SituationPanel } from './situation-panel';
import { VoicePanel } from './voice-panel';

const MOBILE_QUERY = '(width < 64rem)';

/** 대화 영역은 상단 바 바로 아래에서 화면 높이를 채우므로 모바일에서는 창 스크롤 0이 제자리다. */
function resetMobileScroll() {
  requestAnimationFrame(() => {
    if (document.activeElement?.tagName === 'TEXTAREA') return;
    if (window.matchMedia(MOBILE_QUERY).matches && window.scrollY > 0) {
      window.scrollTo({ top: 0 });
    }
  });
}

/** S-04 AI 대화와 S-05 후보 결과이고, 대화는 sessionStorage에 남아 새로 고쳐도 이어진다. */
export function AiChat() {
  const t = useTranslations('ai');
  const conversation = useConversation((state) => state);
  const { messages, status, hasEmergency } = conversation;
  const { cancel, restart } = conversation;
  const send = useSendWithLocation(
    conversation.send,
    conversation.context.location !== null,
  );

  const isRestored = useSyncExternalStore(
    restoredState.subscribe,
    restoredState.get,
    restoredState.getServer,
  );
  const { status: sessionStatus } = useSession();
  const isMember = sessionStatus === 'authenticated';
  const scope: DailyScope = isMember ? 'member' : 'anonymous';

  /** 회원이 쓰던 대화를 로그아웃한 뒤 열면 대화와 내 상황(건강 정보·위치)을 모두 버린다. */
  useEffect(() => {
    if (
      !isRestored ||
      sessionStatus === 'pending' ||
      sessionStatus === 'error'
    ) {
      return;
    }
    const state = conversationStore.getState();
    if (
      shouldDiscardFor(
        state,
        sessionStatus === 'authenticated' ? 'member' : 'anonymous',
      )
    ) {
      state.discard();
    }
  }, [isRestored, sessionStatus]);
  const voice = useVoiceInput();
  const notice = useAiNotice();
  const logRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const [isConfirmingRestart, setIsConfirmingRestart] = useState(false);
  const isRestartConfirmed = useRef(false);
  const [draft, setDraft] = useState<string | null>(null);
  const hasTakenQueue = useRef(false);

  const today = useKstDate();
  const isOverDaily = isOverDailyLimit(conversation, scope, today);
  const isOpen = canSend(conversation) && !isOverDaily;
  const isLocked = status === 'stopped' || status === 'ended' || isOverDaily;
  const usage: DailyUsage = {
    limit:
      sessionStatus === 'pending'
        ? null
        : isMember
          ? AI_DAILY_LIMIT.member
          : AI_DAILY_LIMIT.anonymous,
    remaining: dailyRemaining(conversation, scope, today),
  };

  useEffect(() => {
    void restoreConversation();
  }, []);

  /** 넘겨받은 질문은 한 번만 쓰고, 이어지는 대화가 있으면 섞지 않고 입력창에만 채운다. */
  useEffect(() => {
    if (!isRestored || sessionStatus === 'pending' || hasTakenQueue.current) {
      return;
    }
    hasTakenQueue.current = true;
    const queued = takeQueuedAsk();
    if (!queued) return;
    if (queued.mode === 'send' && messages.length === 0) {
      handlePick(queued.text);
      return;
    }
    /** 효과 안에서 바로 상태를 바꾸지 않게 입력창 채우기는 그리기가 끝난 뒤로 미룬다. */
    void Promise.resolve().then(() => setDraft(queued.text));
  });

  useLogPin(logRef, {
    messageCount: messages.length,
    status,
    isRestored,
    isOverDaily,
  });

  /** 입력창이 사라지거나 막히면 포커스가 body로 빠지지 않게 대화 기록으로 옮긴다. */
  useEffect(() => {
    if (!isLocked) return;
    const active = document.activeElement;
    if (!active || active === document.body || active === textareaRef.current) {
      logRef.current?.focus({ preventScroll: true });
    }
    resetMobileScroll();
  }, [isLocked]);

  /** 안내를 처음 확인하면 입력창을 다시 제출해, 보낸 뒤 입력창을 비우는 흐름을 그대로 탄다. */
  function handleSend(text: string) {
    const resubmit = () => textareaRef.current?.form?.requestSubmit();
    if (!notice.ensure(['ai'], resubmit)) return false;
    return send(text, scope);
  }

  function handlePick(text: string) {
    if (!notice.ensure(['ai'], () => handlePick(text))) return;
    if (send(text, scope)) logRef.current?.focus({ preventScroll: true });
  }

  function handleMic() {
    if (notice.ensure(['ai', 'voice'], voice.start)) voice.start();
  }

  function handleVoiceSend(text: string) {
    if (!notice.ensure(['ai'], () => handleVoiceSend(text))) return;
    if (send(text, scope)) {
      voice.cancel();
      logRef.current?.focus({ preventScroll: true });
    }
  }

  function handleRestart() {
    voice.cancel();
    restart();
    requestAnimationFrame(() => textareaRef.current?.focus());
  }

  /** 받은 답이 지워지므로 지울 것이 있으면 먼저 묻는다. */
  function requestRestart() {
    if (shouldConfirmRestart(conversation)) setIsConfirmingRestart(true);
    else handleRestart();
  }

  function handleCancel() {
    cancel();
    logRef.current?.focus({ preventScroll: true });
  }

  /** 입력을 마치면 탭바가 돌아와 대화 영역이 다시 화면 높이에 맞으므로, 내려간 창 스크롤을 되돌린다. */
  function handleBlur(event: FocusEvent<HTMLElement>) {
    if (event.target.tagName === 'TEXTAREA') resetMobileScroll();
  }

  /** 입력 중에 버튼을 누르면 blur로 탭바가 돌아와 클릭이 빗나가므로, 누르는 순간에는 포커스를 옮기지 않는다. */
  function keepTypingFocus(event: MouseEvent<HTMLElement>) {
    if (document.activeElement?.tagName !== 'TEXTAREA') return;
    if (!(event.target instanceof Element)) return;
    if (event.target.closest('button, a')) event.preventDefault();
  }

  function focusComposer() {
    textareaRef.current?.focus();
  }

  function closeVoice() {
    voice.cancel();
    requestAnimationFrame(focusComposer);
  }

  return (
    <PageContainer className="max-lg:px-0 lg:py-10">
      <div className="@container/chat flex lg:items-start lg:gap-8">
        <section
          aria-labelledby="ai-chat-title"
          onMouseDown={keepTypingFocus}
          onBlur={handleBlur}
          className={cn(
            'group/chat flex min-w-0 flex-1 flex-col bg-bg md:mx-auto md:max-w-2xl lg:mx-0 lg:max-w-none lg:border lg:border-border',
            /** 모바일은 상단 바와 탭바 사이를 채우고, 입력 중에는 탭바가 숨으므로(globals.css) 그 높이까지 쓴다. */
            'h-[calc(100dvh-var(--spacing-top-bar)-var(--spacing-tab-bar)-env(safe-area-inset-top,0px)-env(safe-area-inset-bottom,0px))]',
            'max-lg:has-[textarea:focus]:h-[calc(100dvh-var(--spacing-top-bar)-env(safe-area-inset-top,0px))]',
            'lg:h-[calc(100dvh-var(--spacing-top-nav)-5rem)] lg:max-h-240 lg:min-h-150 lg:overflow-hidden lg:rounded-xl',
          )}
        >
          {/* 글자가 커서 폭이 18rem보다 좁으면 안내 띠의 둘째 문장을 접고, 입력하는 동안은 제목과 띠를 숨긴다. */}
          <div className="@max-[18rem]/chat:group-has-[textarea:focus]/chat:hidden">
            <ChatHeader
              titleId="ai-chat-title"
              dailyLimit={usage.limit}
              dailyRemaining={usage.remaining}
              onRestart={messages.length > 0 ? requestRestart : undefined}
            />
            <p className="border-b border-hairline py-2 px-page text-body-sm text-text-secondary lg:mx-8 lg:mt-2 lg:px-0 lg:pb-3">
              {t.rich('header.disclaimer', {
                more: (chunks) => (
                  <span className="@max-[18rem]/chat:hidden">{chunks}</span>
                ),
              })}
            </p>
          </div>
          <div className="group-has-[textarea:focus]/chat:hidden">
            <SituationPanel placement="chat" />
          </div>
          {hasEmergency && (
            <div className="pt-3 px-page lg:px-8">
              <EmergencyBanner />
            </div>
          )}
          <ChatLog
            ref={logRef}
            conversation={conversation}
            scope={scope}
            isOpen={isOpen}
            isOverDaily={isOverDaily}
            isAnonymous={sessionStatus === 'anonymous'}
            usage={usage}
            onPick={handlePick}
            onAskMore={focusComposer}
            onRestart={requestRestart}
            onCancel={handleCancel}
          />
          {status === 'stopped' ? null : voice.state.phase !== 'off' ? (
            <VoicePanel
              state={voice.state}
              elapsed={voice.elapsed}
              onFinish={voice.finish}
              onCancel={closeVoice}
              onRetry={voice.retry}
              onRerecord={voice.start}
              onSend={handleVoiceSend}
              onTypeInstead={closeVoice}
            />
          ) : (
            <Composer
              textareaRef={textareaRef}
              isSending={status === 'sending'}
              isDisabled={status === 'ended' || isOverDaily}
              disabledPlaceholder={
                isOverDaily
                  ? isMember
                    ? t('limit.placeholderMember')
                    : t('limit.placeholderAnonymous')
                  : t('ended.placeholder')
              }
              onSend={handleSend}
              draft={draft}
              onMic={voice.engine ? handleMic : undefined}
            />
          )}
        </section>
        <AiSideRail
          sessionStatus={sessionStatus}
          dailyRemaining={usage.remaining}
        />
      </div>
      <AiNoticeDialog
        kinds={notice.kinds}
        engine={voice.engine}
        onConfirm={notice.confirm}
        onDismiss={notice.dismiss}
      />
      <ConfirmDialog
        open={isConfirmingRestart}
        onOpenChange={setIsConfirmingRestart}
        title={t('header.restartConfirm.title')}
        description={t('header.restartConfirm.description')}
        cancelLabel={t('header.restartConfirm.cancel')}
        confirmLabel={t('header.restartConfirm.confirm')}
        confirmVariant="primary"
        onConfirm={() => {
          voice.cancel();
          restart();
          isRestartConfirmed.current = true;
          setIsConfirmingRestart(false);
        }}
        onCloseAutoFocus={(event) => {
          if (!isRestartConfirmed.current) return;
          isRestartConfirmed.current = false;
          event.preventDefault();
          focusComposer();
        }}
      />
    </PageContainer>
  );
}
