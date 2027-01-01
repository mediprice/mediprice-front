'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTranslations } from 'next-intl';

import { useMyMenuItems } from './use-my-menu-items';

/** 마이 홈이 하위 화면에서 함께 활성화되지 않게 경로가 같을 때만 현재 항목이다. */
export function MySideNav() {
  const t = useTranslations('mypage.menu');
  const pathname = usePathname();
  const items = useMyMenuItems();
  return (
    <nav aria-label={t('label')} className="-mx-3 hidden lg:block">
      <ul className="flex flex-col gap-0.5">
        {items.map((item) => (
          <li key={item.key}>
            <Link
              href={item.href}
              aria-current={pathname === item.href ? 'page' : undefined}
              className="flex min-h-11 items-center gap-2.5 rounded-lg px-3 py-2 text-label text-text-secondary hover:bg-surface hover:text-text-primary active:bg-surface aria-[current=page]:bg-primary-tint aria-[current=page]:text-label-bold aria-[current=page]:text-primary-text [&_svg]:size-5 [&_svg]:shrink-0"
            >
              {item.icon}
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
