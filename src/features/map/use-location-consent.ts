'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { consentMutations } from '@/features/auth/queries';
import { showToast } from '@/features/feedback/toast-store';
import { errorMessageKey } from '@/lib/api/error-message';

export function useLocationConsent({
  onAgreed,
  onDeclined,
}: {
  onAgreed: () => void;
  onDeclined: () => void;
}) {
  const tErrors = useTranslations('errors');
  const queryClient = useQueryClient();
  const [isOpen, setIsOpen] = useState(false);
  const save = useMutation(consentMutations.agreeLocation(queryClient));

  return {
    isOpen,
    isSaving: save.isPending,
    open: () => setIsOpen(true),
    close: () => {
      if (save.isPending) return;
      setIsOpen(false);
      onDeclined();
    },
    agree: () =>
      save.mutate(undefined, {
        onSuccess: () => {
          setIsOpen(false);
          onAgreed();
        },
        onError: (error) => showToast(tErrors(errorMessageKey(error))),
      }),
  };
}
