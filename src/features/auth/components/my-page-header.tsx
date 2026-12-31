import type { ReactNode } from 'react';

import {
  COLUMN_WIDTH,
  PageContainer,
} from '@/components/layout/page-container';
import { cn } from '@/lib/utils';

/** 내 정보 화면 머리. 바탕은 아래 본문과 같은 surface라 띠로 보이지 않는다. md 구간은 모바일 한 열을 가운데 좁은 폭으로 둔다(본문도 같은 폭). */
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
