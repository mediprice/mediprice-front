import type { ComponentProps } from 'react';

import { cn } from '@/lib/utils';

/** 옆 메뉴 없는 한 열 화면의 데스크톱 폭. 본문 폭(672·768px)에 좌우 여백을 더해 화면 가운데에 둔다. */
export const COLUMN_WIDTH = {
  md: 'lg:max-w-[calc(42rem+var(--page-gutter)*2)]',
  lg: 'lg:max-w-[calc(48rem+var(--page-gutter)*2)]',
} as const;

/** 화면 폭별 좌우 여백(24·28·40px, 노치 포함)과 데스크톱 1200px 본문 폭을 맞춘다. */
export function PageContainer({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="page-container"
      className={cn('mx-auto w-full max-w-page px-page', className)}
      {...props}
    />
  );
}
