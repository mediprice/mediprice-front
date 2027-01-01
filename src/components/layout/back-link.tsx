'use client';

import type { Route } from 'next';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { ComponentProps } from 'react';

import { canGoBackInApp } from '@/lib/navigation/history-depth';

/** 앱 안에서 왔으면 뒤로 가기로 검색어·필터·스크롤을 되살리고, 처음 들어왔으면 fallbackHref로 바꿔 간다. */
export function BackLink<T extends string>({
  fallbackHref,
  onClick,
  ...props
}: Omit<ComponentProps<typeof Link>, 'href' | 'replace'> & {
  fallbackHref: Route<T>;
}) {
  const router = useRouter();
  return (
    <Link
      {...props}
      href={fallbackHref}
      replace
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented) return;
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
          return;
        if (canGoBackInApp()) {
          event.preventDefault();
          router.back();
        }
      }}
    />
  );
}
