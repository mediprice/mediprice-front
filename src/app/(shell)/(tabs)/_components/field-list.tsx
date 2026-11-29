import {
  Activity,
  ChevronRight,
  Eye,
  LayoutGrid,
  MapPin,
  ScanLine,
  Smile,
  Syringe,
} from 'lucide-react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';

import { HOME_CATEGORIES, type HomeCategoryId } from '@/features/npay/catalog';
import { cn } from '@/lib/utils';

/** 분야마다 다른 색 타일로 한눈에 구분한다(색만으로 구분하지 않게 이름을 함께 쓴다). */
const TILES: Record<HomeCategoryId | 'all' | 'nearby', string> = {
  physio: 'bg-cat-orange-tint text-cat-orange',
  dental: 'bg-cat-blue-tint text-cat-blue',
  eye: 'bg-cat-violet-tint text-cat-violet',
  vaccine: 'bg-cat-green-tint text-cat-green',
  imaging: 'bg-cat-teal-tint text-cat-teal',
  all: 'bg-cat-gray-tint text-cat-gray',
  nearby: 'bg-cat-green-tint text-cat-green',
};

const ICONS: Record<HomeCategoryId | 'all', ReactNode> = {
  physio: <Activity />,
  dental: <Smile />,
  eye: <Eye />,
  vaccine: <Syringe />,
  imaging: <ScanLine />,
  all: <LayoutGrid />,
};

function Row({
  href,
  icon,
  tile,
  title,
  hint,
}: {
  href: Parameters<typeof Link>[0]['href'];
  icon: ReactNode;
  tile: string;
  title: string;
  hint: string;
}) {
  return (
    <Link
      href={href}
      className="-mx-2 flex min-h-16 items-center gap-3 rounded-xl px-2 py-3 hover:bg-surface"
    >
      <span
        aria-hidden="true"
        className={cn(
          'flex size-11 shrink-0 items-center justify-center rounded-[0.875rem] [&_svg]:size-5.5 [&_svg]:[stroke-width:2]',
          tile,
        )}
      >
        {icon}
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-body font-semibold">{title}</span>
        <span className="text-body-sm text-text-secondary">{hint}</span>
      </span>
      <ChevronRight
        aria-hidden="true"
        className="size-5 shrink-0 text-text-tertiary"
        strokeWidth={1.75}
      />
    </Link>
  );
}

/** 홈의 분야 목록. 분야마다 대표 항목을 한 줄로 보여 줘 무엇이 들어 있는지 알 수 있게 하고, 끝에 내 주변 병원 입구를 둔다. */
export function FieldList() {
  const t = useTranslations('home.categories');
  const ids = [...HOME_CATEGORIES.map(({ id }) => id), 'all' as const];
  return (
    <section
      aria-labelledby="home-categories"
      data-tour="fields"
      className="flex flex-col"
    >
      <h2 id="home-categories" className="text-subheading">
        {t('title')}
      </h2>
      <ul className="mt-2 flex flex-col divide-y divide-hairline">
        {ids.map((id) => (
          <li key={id}>
            <Row
              href={{ pathname: '/search', query: { category: id } }}
              icon={ICONS[id]}
              tile={TILES[id]}
              title={t(id)}
              hint={t(`hints.${id}`)}
            />
          </li>
        ))}
        <li>
          <Row
            href="/map"
            icon={<MapPin />}
            tile={TILES.nearby}
            title={t('nearbyTitle')}
            hint={t('nearbyDescription')}
          />
        </li>
      </ul>
    </section>
  );
}
