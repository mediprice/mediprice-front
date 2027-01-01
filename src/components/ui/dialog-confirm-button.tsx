'use client';

import { useTranslations } from 'next-intl';
import type { ComponentProps } from 'react';

import { cn } from '@/lib/utils';

import { Button } from './button';

export function DialogConfirmButton({
  className,
  ...props
}: Omit<ComponentProps<typeof Button>, 'children'>) {
  const t = useTranslations('common.actions');
  return (
    <Button size="lg" className={cn('w-full', className)} {...props}>
      {t('confirm')}
    </Button>
  );
}
