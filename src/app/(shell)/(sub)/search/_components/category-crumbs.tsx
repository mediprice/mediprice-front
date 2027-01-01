import { ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';

import {
  Breadcrumb,
  BreadcrumbCurrent,
  BreadcrumbLink,
} from '@/components/layout/breadcrumb';
import { Skeleton } from '@/components/ui/skeleton';

import type { categoryHref } from './category-href';
import { KeepPhrase } from './keep-phrase';

export type Crumb = {
  key: string;
  label: string;
  href: ReturnType<typeof categoryHref>;
};

/** current가 없으면(분류 이름을 아직 모름) 같은 높이의 자리만 잡는다. */
export function CategoryCrumbs({
  parents,
  current,
}: {
  parents: readonly Crumb[];
  current: Crumb | undefined;
}) {
  const t = useTranslations('search');

  return (
    <>
      <Breadcrumb>
        <BreadcrumbLink href="/">{t('breadcrumb.home')}</BreadcrumbLink>
        {parents.map((crumb) => (
          <BreadcrumbLink key={crumb.key} href={crumb.href}>
            <KeepPhrase text={crumb.label} />
          </BreadcrumbLink>
        ))}
        <BreadcrumbCurrent>
          {current ? (
            <KeepPhrase text={current.label} />
          ) : (
            <Skeleton className="inline-block h-5 w-20" />
          )}
        </BreadcrumbCurrent>
      </Breadcrumb>
      {/* 모바일 경로는 이 화면에서 직접 그리고, 데스크톱은 위의 Breadcrumb를 쓴다. */}
      <nav aria-label={t('category.breadcrumb')} className="lg:hidden">
        <ol className="flex flex-wrap items-center gap-x-1 text-caption-bold text-text-secondary">
          {parents.map((crumb) => (
            <li key={crumb.key} className="flex items-center gap-1">
              <Link
                href={crumb.href}
                className="inline-flex min-h-11 items-center rounded-sm hover:text-primary-text hover:underline"
              >
                <KeepPhrase text={crumb.label} />
              </Link>
              <ChevronRight aria-hidden="true" className="size-4" />
            </li>
          ))}
          <li aria-current="page" className="flex min-h-11 items-center">
            {current ? (
              <KeepPhrase text={current.label} />
            ) : (
              <Skeleton className="h-4 w-16" />
            )}
          </li>
        </ol>
      </nav>
    </>
  );
}
