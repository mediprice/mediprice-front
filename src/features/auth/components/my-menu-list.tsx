import { ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';

import { type MyMenuItem, useMyMenuItems } from './use-my-menu-items';

/** 폭은 감싼 본문(MySubPageBody)이 정한다. */
export function MyMenuList() {
  const items = useMyMenuItems().filter((item) => item.key !== 'home');
  return (
    <ul className="flex flex-col divide-y divide-hairline">
      {items.map((item) => (
        <li key={item.key}>
          <Link
            href={item.href}
            className="-mx-2 flex min-h-16 items-center gap-3 rounded-xl px-2 py-3 hover:bg-surface active:bg-surface"
          >
            <MenuContent item={item} />
            <ChevronRight
              aria-hidden="true"
              className="size-5 shrink-0 text-text-tertiary"
            />
          </Link>
        </li>
      ))}
    </ul>
  );
}

function MenuContent({ item }: { item: MyMenuItem }) {
  const t = useTranslations('mypage.menu.description');
  return (
    <>
      <span
        aria-hidden="true"
        className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary-tint text-primary [&_svg]:size-5"
      >
        {item.icon}
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-body text-text-primary">{item.label}</span>
        {item.key !== 'home' && (
          <span className="text-body-sm text-text-secondary">
            {t(item.key)}
          </span>
        )}
      </span>
    </>
  );
}
