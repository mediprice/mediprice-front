import {
  Activity,
  Eye,
  LayoutGrid,
  MapPin,
  ScanLine,
  Smile,
  Syringe,
} from 'lucide-react';
import type { ReactNode } from 'react';

import type { HomeCategoryId } from '@/features/npay/catalog';
import { cn } from '@/lib/utils';

export type CategoryTileKind = HomeCategoryId | 'all' | 'nearby';

const ICONS: Record<CategoryTileKind, ReactNode> = {
  physio: <Activity />,
  dental: <Smile />,
  eye: <Eye />,
  vaccine: <Syringe />,
  imaging: <ScanLine />,
  all: <LayoutGrid />,
  nearby: <MapPin />,
};

/** 분야마다 다른 색. 색만으로 구분하지 않도록 늘 이름과 함께 쓴다. */
const COLORS: Record<CategoryTileKind, string> = {
  physio: 'bg-cat-orange-tint text-cat-orange',
  dental: 'bg-cat-blue-tint text-cat-blue',
  eye: 'bg-cat-violet-tint text-cat-violet',
  vaccine: 'bg-cat-green-tint text-cat-green',
  imaging: 'bg-cat-teal-tint text-cat-teal',
  all: 'bg-cat-gray-tint text-cat-gray',
  nearby: 'bg-cat-green-tint text-cat-green',
};

/** 분야 아이콘 타일(시안 C). 홈 분야 목록·인기 항목·전체 분류가 같은 모양을 쓴다. */
export function CategoryTile({
  kind,
  size = 'md',
  className,
}: {
  kind: CategoryTileKind;
  size?: 'md' | 'lg';
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'flex shrink-0 items-center justify-center [&_svg]:[stroke-width:2]',
        size === 'lg'
          ? 'size-14 rounded-2xl [&_svg]:size-7'
          : 'size-11 rounded-[0.875rem] [&_svg]:size-5.5',
        COLORS[kind],
        className,
      )}
    >
      {ICONS[kind]}
    </span>
  );
}
