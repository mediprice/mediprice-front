import { ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';

import { Tag } from '@/components/ui/tag';
import { cn } from '@/lib/utils';

import { type MyMenuItem, useMyMenuItems } from './use-my-menu-items';

/** 모든 폭에서 한 줄 목록이다. 데스크톱은 줄이 너무 길어지지 않게 폭을 좁힌다. */
export function MyMenuList() {
  const t = useTranslations('mypage.menu');
  const items = useMyMenuItems().filter((item) => item.key !== 'home');
  return (
    <ul className="flex flex-col divide-y divide-hairline lg:max-w-160">
      {items.map((item) => (
        <li key={item.key}>
          {item.href ? (
            <Link
              href={item.href}
              className="-mx-2 flex min-h-16 items-center gap-3 rounded-xl px-2 py-3 hover:bg-surface active:bg-surface"
            >
              <MenuContent item={item} />
              <ChevronRight
                aria-hidden="true"
                className="size-5 shrink-0 text-text-tertiary"
                strokeWidth={1.75}
              />
            </Link>
          ) : (
            <div
              aria-disabled="true"
              className="flex min-h-16 items-center gap-3 py-3 text-text-tertiary"
            >
              <MenuContent item={item} />
              <Tag>{t('comingSoon')}</Tag>
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}

function MenuContent({ item }: { item: MyMenuItem }) {
  const t = useTranslations('mypage.menu.description');
  const isEnabled = item.href !== null;
  return (
    <>
      <span
        aria-hidden="true"
        className={cn(
          'flex size-10 shrink-0 items-center justify-center rounded-lg [&_svg]:size-5',
          isEnabled
            ? 'bg-primary-tint text-primary'
            : 'bg-surface-strong text-text-tertiary',
        )}
      >
        {item.icon}
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span
          className={cn(
            'text-body',
            isEnabled ? 'text-text-primary' : 'text-text-tertiary',
          )}
        >
          {item.label}
        </span>
        {item.key !== 'home' && (
          <span className="text-body-sm text-text-secondary">
            {t(item.key)}
          </span>
        )}
      </span>
    </>
  );
}
