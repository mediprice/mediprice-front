import { Heart, Map as MapIcon, Sparkles, UserRound } from 'lucide-react';
import { useTranslations } from 'next-intl';

import type { NavItem } from '@/components/layout/nav-item';

import { HouseIcon } from './house-icon';

/** 활성 탭은 아이콘을 채우므로 집은 문(마지막 path)을 비워 모양을 지킨다. */
export function useNavItems(): NavItem[] {
  const t = useTranslations('nav');
  const icon = { 'aria-hidden': true } as const;
  return [
    {
      href: '/',
      label: t('home'),
      icon: (
        <HouseIcon
          {...icon}
          className="in-nav-on:[&>path:last-child]:fill-bg"
        />
      ),
    },
    { href: '/map', label: t('map'), icon: <MapIcon {...icon} /> },
    { href: '/ai', label: t('ai'), icon: <Sparkles {...icon} /> },
    { href: '/favorites', label: t('favorites'), icon: <Heart {...icon} /> },
    { href: '/my', label: t('my'), icon: <UserRound {...icon} /> },
  ];
}
