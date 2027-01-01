import type { ReactNode } from 'react';

import {
  COLUMN_WIDTH,
  PageContainer,
} from '@/components/layout/page-container';
import { cn } from '@/lib/utils';

/** md 구간은 모바일 한 열을 가운데 좁은 폭으로 둔다(본문도 같은 폭). */
export function MyPageHeader({
  className,
  column,
  children,
}: {
  className?: string;
  column?: keyof typeof COLUMN_WIDTH;
  children: ReactNode;
}) {
  return (
    <div className={cn('bg-bg', className)}>
      <PageContainer
        className={cn(
          'flex flex-col gap-2 pt-6 md:max-w-2xl lg:py-10',
          column ? COLUMN_WIDTH[column] : 'lg:max-w-page',
        )}
      >
        {children}
      </PageContainer>
    </div>
  );
}
