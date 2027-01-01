import type { ReactNode } from 'react';

import { PageContainer } from '@/components/layout/page-container';

export function ResultsLayout({
  children,
  aside,
}: {
  children: ReactNode;
  aside?: ReactNode;
}) {
  return (
    <div className="flex-1 border-t-[10px] border-surface bg-bg lg:border-t-0">
      <PageContainer className="grid grid-cols-1 gap-6 pt-2 pb-section md:max-w-2xl lg:max-w-page lg:grid-cols-[minmax(0,1fr)_22.5rem] lg:items-start lg:gap-10 lg:pt-0 [&>*]:min-w-0">
        <div className="min-w-0 space-y-4">{children}</div>
        {aside}
      </PageContainer>
    </div>
  );
}
