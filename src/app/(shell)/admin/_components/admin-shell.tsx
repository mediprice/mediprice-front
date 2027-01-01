import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';

import { PageContainer } from '@/components/layout/page-container';
import { SubTopBar } from '@/components/layout/sub-top-bar';
import { AdminNav } from '@/features/admin/components/admin-nav';

export function AdminShell({ children }: { children: ReactNode }) {
  const t = useTranslations('admin.header');
  return (
    <>
      <SubTopBar title={t('label')} backHref="/my" />
      <PageContainer className="pt-2 lg:pt-6">
        <AdminNav />
      </PageContainer>
      <PageContainer className="flex flex-1 flex-col gap-8 pt-6 pb-section lg:pt-8">
        {children}
      </PageContainer>
    </>
  );
}
