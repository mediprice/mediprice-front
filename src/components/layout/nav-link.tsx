'use client';

import type { Route } from 'next';
import Link, { useLinkStatus } from 'next/link';
import { usePathname } from 'next/navigation';
import type { ComponentProps } from 'react';

function isCurrentPath(pathname: string, href: string) {
  if (href === '/') return pathname === '/';
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** useLinkStatus는 Link의 자식에서만 값을 주므로 표시만 하는 자식을 둔다. */
function PendingMark() {
  const { pending } = useLinkStatus();
  return pending ? <span data-nav-pending hidden /> : null;
}

/**
 * 현재 경로면 aria-current="page"를 붙인다. 활성 스타일은 부모가 `nav-on:`(globals.css)으로 준다:
 * 누른 직후 다음 화면이 오기 전에도 누른 항목이 선택 색이 되고, 그동안 이전 항목은 풀린다.
 */
export function NavLink({
  href,
  children,
  ...props
}: Omit<ComponentProps<typeof Link>, 'href' | 'onClick'> & { href: Route }) {
  const pathname = usePathname();
  return (
    <Link
      href={href}
      aria-current={isCurrentPath(pathname, href) ? 'page' : undefined}
      {...props}
      /** 이미 가는 중인 항목을 또 누르면 같은 화면을 다시 요청하지 않는다. */
      onClick={(event) => {
        if (event.currentTarget.querySelector('[data-nav-pending]')) {
          event.preventDefault();
        }
      }}
    >
      {children}
      <PendingMark />
    </Link>
  );
}
