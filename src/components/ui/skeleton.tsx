import type { ComponentProps } from 'react';

import { cn } from '@/lib/utils';

export function Skeleton({ className, ...props }: ComponentProps<'span'>) {
  return (
    <span
      aria-hidden="true"
      data-slot="skeleton"
      className={cn(
        'block animate-pulse rounded-md bg-surface-strong',
        className,
      )}
      {...props}
    />
  );
}
