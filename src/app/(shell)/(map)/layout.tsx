import type { ReactNode } from 'react';

import { useNavItems } from '@/app/(shell)/_components/use-nav-items';
import { BottomTabBar } from '@/components/layout/bottom-tab-bar';

/** 지도 탭. 지도가 화면 전체를 쓰므로 모바일 상단 바와 푸터가 없고, 하단 탭바는 지도 위에 얹힌다(시트가 그만큼 띄운다). */
export default function MapLayout({ children }: { children: ReactNode }) {
  const navItems = useNavItems();
  return (
    <>
      <main
        id="main"
        tabIndex={-1}
        className="flex h-dvh flex-col outline-none lg:h-[calc(100dvh-var(--spacing-top-nav))]"
      >
        {children}
      </main>
      <BottomTabBar items={navItems} />
    </>
  );
}
