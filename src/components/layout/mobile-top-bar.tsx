import type { ReactNode } from 'react';

import { BrandLink } from './brand-link';

/** 큰 글자에서 화면을 덜 가리게 위에 붙이지 않고 본문과 함께 스크롤한다. */
export function MobileTopBar({ actions }: { actions?: ReactNode }) {
  return (
    <header className="bg-bg pt-safe lg:hidden">
      <div className="flex h-top-bar items-center justify-between gap-2 px-page">
        <div className="min-w-0">
          <BrandLink />
        </div>
        <div className="flex shrink-0 items-center gap-2">{actions}</div>
      </div>
    </header>
  );
}
