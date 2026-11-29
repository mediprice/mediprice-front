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
  title,
  hint,
}: {
  href: Parameters<typeof Link>[0]['href'];
  icon: ReactNode;
  title: string;
  hint: string;
}) {
  return (
    <Link
      href={href}
      className="flex min-h-16 items-center gap-3 py-3 hover:bg-surface lg:px-2"
    >
      <span
        aria-hidden="true"
        className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-surface text-text-secondary [&_svg]:size-5 [&_svg]:[stroke-width:1.75]"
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
      className="rounded-xl bg-bg px-4 pt-4 pb-1 shadow-card lg:px-6"
    >
      <h2 id="home-categories" className="text-subheading">
        {t('title')}
      </h2>
      <ul className="mt-1 flex flex-col divide-y divide-hairline">
        {ids.map((id) => (
          <li key={id}>
            <Row
              href={{ pathname: '/search', query: { category: id } }}
              icon={ICONS[id]}
              title={t(id)}
              hint={t(`hints.${id}`)}
            />
          </li>
        ))}
        <li>
          <Row
            href="/map"
            icon={<MapPin />}
            title={t('nearbyTitle')}
            hint={t('nearbyDescription')}
          />
        </li>
      </ul>
    </section>
  );
}
