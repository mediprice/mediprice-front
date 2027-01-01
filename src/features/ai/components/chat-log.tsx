'use client';

import { useTranslations } from 'next-intl';
import type { Ref } from 'react';

import {
  canRetry,
  type Conversation,
  type DailyScope,
  isNearEnd,
  SESSION_TURN_LIMIT,
} from '@/features/ai/conversation';

import { AssistantMessage } from './assistant-message';
import { ChatEnded } from './chat-ended';
import { ChatIntro } from './chat-intro';
import { DailyLimitNotice } from './daily-limit-notice';
import type { DailyUsage } from './send-cost-hint';
import { TurnFailure } from './turn-failure';
import { TypingIndicator } from './typing-indicator';
import { UserBubble } from './user-bubble';

export function ChatLog({
  ref,
  conversation,
  scope,
  isOpen,
  isOverDaily,
  isAnonymous,
  usage,
  onPick,
  onAskMore,
  onRestart,
  onCancel,
}: {
  ref: Ref<HTMLDivElement>;
  conversation: Conversation & {
    sentAt: number | null;
    retry: (scope: DailyScope) => void;
  };
  scope: DailyScope;
  isOpen: boolean;
  isOverDaily: boolean;
  isAnonymous: boolean;
  usage: DailyUsage;
  onPick: (text: string) => void;
  onAskMore: () => void;
  onRestart: () => void;
  onCancel: () => void;
}) {
  const t = useTranslations('ai');
  const { messages, status, failure, sentAt, retry } = conversation;
  const lastMessage = messages.at(-1);

  return (
    <div
      ref={ref}
      role="log"
      aria-label={t('log.label')}
      tabIndex={-1}
      /** 입력창 위에서 내용이 잘려 보이지 않게 아래 24px를 흐리고, 끝까지 내리면 아래 여백(28px)만 흐려진다. */
      className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain [mask-image:linear-gradient(to_bottom,#000_calc(100%-24px),transparent)] outline-none"
    >
      <div className="flex min-h-full flex-col justify-end gap-4 pt-4 px-page pb-7 lg:px-8 lg:pt-5">
        <div data-chat-item>
          <ChatIntro
            onPick={messages.length === 0 && isOpen ? onPick : undefined}
            isAnonymous={isAnonymous}
            usage={usage}
          />
        </div>
        {messages.map((message) => (
          <div key={message.id} data-chat-item>
            {message.role === 'user' ? (
              <UserBubble text={message.text} />
            ) : (
              <AssistantMessage
                message={message}
                isActive={message === lastMessage && isOpen}
                onAnswer={onPick}
                onAskMore={onAskMore}
                onRestart={onRestart}
                usage={usage}
              />
            )}
          </div>
        ))}
        {status === 'sending' && (
          <div data-chat-item>
            <TypingIndicator sentAt={sentAt} onCancel={onCancel} />
          </div>
        )}
        {status === 'failed' && failure && !isOverDaily && (
          <div data-chat-item>
            <TurnFailure
              failure={
                failure !== 'quota'
                  ? failure
                  : conversation.dailyScope === scope
                    ? 'resumeNextDay'
                    : 'resumeAfterLogin'
              }
              onRetry={canRetry(conversation) ? () => retry(scope) : undefined}
            />
          </div>
        )}
        {isNearEnd(conversation) && !isOverDaily && (
          <p className="text-center text-caption text-text-tertiary">
            {t('turns.nearEnd', { count: SESSION_TURN_LIMIT })}
          </p>
        )}
        {isOverDaily ? (
          <div data-chat-item>
            <DailyLimitNotice isMember={scope === 'member'} />
          </div>
        ) : (
          status === 'ended' && (
            <div data-chat-item>
              <ChatEnded onRestart={onRestart} />
            </div>
          )
        )}
      </div>
    </div>
  );
}
