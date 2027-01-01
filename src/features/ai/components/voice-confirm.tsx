'use client';

import { Pencil } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useId, useState } from 'react';

import { Button } from '@/components/ui/button';
import { MAX_INPUT_LENGTH } from '@/features/ai/limits';

import { VoiceActions } from './voice-actions';

export function VoiceConfirm({
  text,
  onRerecord,
  onSend,
}: {
  text: string;
  onRerecord: () => void;
  onSend: (text: string) => void;
}) {
  const t = useTranslations('ai.voice.confirm');
  const fieldId = useId();
  const hintId = useId();
  const [draft, setDraft] = useState(text);
  return (
    <>
      <div className="flex flex-col gap-2 rounded-lg border border-border-strong p-4 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-focus-ring">
        <label htmlFor={fieldId} className="sr-only">
          {t('label')}
        </label>
        <textarea
          id={fieldId}
          value={draft}
          maxLength={MAX_INPUT_LENGTH}
          aria-describedby={hintId}
          onChange={(event) => setDraft(event.target.value)}
          className="field-sizing-content max-h-40 min-h-12 w-full resize-none bg-transparent text-field text-text-primary focus-visible:outline-none"
        />
        <p
          id={hintId}
          className="flex items-center gap-1.5 text-caption text-text-tertiary"
        >
          <Pencil aria-hidden="true" className="size-4" />
          {t('hint')}
        </p>
      </div>
      <VoiceActions>
        <Button variant="tint" size="md" onClick={onRerecord}>
          {t('rerecord')}
        </Button>
        <Button
          size="md"
          disabled={draft.trim().length === 0}
          onClick={() => onSend(draft)}
        >
          {t('send')}
        </Button>
      </VoiceActions>
    </>
  );
}
