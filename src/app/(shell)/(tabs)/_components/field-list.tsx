import { ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';

import { HOME_CATEGORIES } from '@/features/npay/catalog';
import {
  CategoryTile,
  type CategoryTileKind,
} from '@/features/npay/components/category-tile';

function Row({
  href,
  kind,
  title,
  hint,
}: {
  href: Parameters<typeof Link>[0]['href'];
  kind: CategoryTileKind;
  title: string;
  hint: string;
}) {
  return (
    <Link
      href={href}
      className="-mx-2 flex min-h-16 items-center gap-3 rounded-xl px-2 py-3 hover:bg-surface active:bg-surface"
    >
      <CategoryTile kind={kind} />
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-body font-semibold">{title}</span>
        <span className="text-body-sm text-text-secondary">{hint}</span>
      </span>
      <ChevronRight
        aria-hidden="true"
        className="size-5 shrink-0 text-text-tertiary"
      />
    </Link>
  );
}

/** 홈의 분야 목록. 분야마다 대표 항목을 한 줄로 보여 줘 무엇이 들어 있는지 알 수 있게 하고, 끝에 내 주변 병원 입구를 둔다. */
export function FieldList() {
  const t = useTranslations('home.categories');
  const ids = [...HOME_CATEGORIES.map(({ id }) => id), 'all' as const];
  return (
    <section aria-labelledby="home-categories" className="flex flex-col">
      <h2 id="home-categories" className="text-heading">
        {t('title')}
      </h2>
      <ul className="mt-2 grid grid-cols-1 md:grid-cols-2 md:gap-x-12 [&>li]:min-w-0 [&>li]:border-b [&>li]:border-hairline">
        {ids.map((id) => (
          <li key={id}>
            <Row
              href={{ pathname: '/search', query: { category: id } }}
              kind={id}
              title={t(id)}
              hint={t(`hints.${id}`)}
            />
          </li>
        ))}
        <li>
          <Row
            href="/map"
            kind="nearby"
            title={t('nearbyTitle')}
            hint={t('nearbyDescription')}
          />
        </li>
      </ul>
    </section>
  );
}
