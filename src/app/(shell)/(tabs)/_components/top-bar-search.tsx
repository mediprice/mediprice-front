'use client';

import { Search } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTranslations } from 'next-intl';

/** 탭 화면 상단 바의 검색 입구. 하위 화면(SubTopBar)과 같은 자리·모양이고, 검색 줄이 이미 있는 홈에서는 그리지 않는다. */
export function TopBarSearch() {
  const t = useTranslations('nav');
  if (usePathname() === '/') return null;
  return (
    <Link
      href="/search"
      aria-label={t('search')}
      className="flex size-11 shrink-0 items-center justify-center rounded-lg text-text-primary active:bg-surface"
    >
      <Search aria-hidden="true" className="size-5" />
    </Link>
  );
}
