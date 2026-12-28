import type { ComponentProps } from 'react';

import { cn } from '@/lib/utils';

/** 화면 제목(h1). 화면마다 하나이고 크기는 text-title 하나다. 모바일 상단 바(SubTopBar)가 같은 말을 이미 보이면 inBar로 모바일에서는 낭독기에만 남긴다. */
export function PageTitle({
  inBar = false,
  className,
  ...props
}: ComponentProps<'h1'> & { inBar?: boolean }) {
  return (
    <h1
      className={cn('text-title', inBar && 'max-lg:sr-only', className)}
      {...props}
    />
  );
}
