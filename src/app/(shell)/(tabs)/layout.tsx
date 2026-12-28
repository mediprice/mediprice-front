import type { ReactNode } from 'react';

import { useNavItems } from '@/app/(shell)/_components/use-nav-items';
import { BottomTabBar } from '@/components/layout/bottom-tab-bar';
import { MobileTopBar } from '@/components/layout/mobile-top-bar';
import { SiteFooter } from '@/components/layout/site-footer';
import { AccountAction } from '@/features/auth/components/account-action';
import { FooterSettings } from '@/features/onboarding/components/footer-settings';

import { TopBarSearch } from './_components/top-bar-search';

export default function TabsLayout({ children }: { children: ReactNode }) {
  const navItems = useNavItems();
  return (
    <>
      <MobileTopBar
        actions={
          <>
            <TopBarSearch />
            <AccountAction compact />
          </>
        }
      />
      <div className="flex min-h-[calc(100dvh-var(--spacing-top-bar))] flex-col lg:min-h-[calc(100dvh-var(--spacing-top-nav))]">
        <main
          id="main"
          tabIndex={-1}
          className="flex flex-1 flex-col outline-none"
        >
          {children}
        </main>
        <SiteFooter
          settings={<FooterSettings />}
          className="pb-tab-bar lg:pb-0"
        />
      </div>
      <BottomTabBar items={navItems} />
    </>
  );
}
