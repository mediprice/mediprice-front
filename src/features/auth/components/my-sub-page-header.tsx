import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';

import {
  Breadcrumb,
  BreadcrumbCurrent,
  BreadcrumbLink,
} from '@/components/layout/breadcrumb';
import {
  COLUMN_WIDTH,
  PageContainer,
} from '@/components/layout/page-container';
import { PageTitle } from '@/components/ui/page-title';
import { cn } from '@/lib/utils';

import { MySideNav } from './my-side-nav';

/** 내 정보 화면의 구역 사이 띠. 모바일은 화면 끝까지 닿는 10px 띠, 본문이 가운데로 좁아지는 md부터는 얇은 선이다. */
export const MY_SECTION_BAND =
  '-mx-page border-t-[10px] border-surface px-page pt-7 md:mx-0 md:border-t md:border-hairline md:px-0';

/**
 * 내 정보 하위 화면(관심·최근 기록·내 후기·의료 프로필·계정)의 머리. 모든 하위 화면이 같은 규칙을 따른다.
 * 데스크톱은 띠에 경로·제목·설명을 두고, 모바일은 상단 바(탭 화면은 띠)가 제목을 말하므로 설명만 둔다.
 * 탭 루트(관심)는 모바일 상단 바에 제목이 없어 띠와 제목을 그대로 보인다.
 */
export function MySubPageHeader({
  title,
  description,
  titleId,
  isTabRoot = false,
}: {
  title: string;
  description: string;
  /** 저장 뒤 포커스를 옮길 때처럼 제목을 가리켜야 하면 준다. */
  titleId?: string;
  isTabRoot?: boolean;
}) {
  const tNav = useTranslations('nav');
  return (
    <div className={'bg-bg'}>
      <PageContainer
        className={cn(
          'flex flex-col gap-2 md:max-w-2xl lg:max-w-page lg:py-10',
          isTabRoot ? 'pt-6' : 'pt-4',
        )}
      >
        <Breadcrumb>
          <BreadcrumbLink href="/my">{tNav('my')}</BreadcrumbLink>
          <BreadcrumbCurrent>{title}</BreadcrumbCurrent>
        </Breadcrumb>
        <PageTitle
          inBar={!isTabRoot}
          id={titleId}
          tabIndex={titleId ? -1 : undefined}
          className="outline-none"
        >
          {title}
        </PageTitle>
        <p className="text-body-sm text-text-secondary">{description}</p>
      </PageContainer>
    </div>
  );
}

/**
 * 내 정보 화면들의 본문 자리. 데스크톱은 옆 메뉴와 한 폭(672px)의 본문, 그보다 좁으면 한 열이다. 모든 내 정보 화면이 이것을 써서 배치와 폭이 같다.
 * 내 정보 홈(isHub)은 본문 목록이 메뉴라서 옆 메뉴 없이 같은 폭의 한 열을 가운데에 둔다.
 */
export function MySubPageBody({
  children,
  isHub = false,
}: {
  children: ReactNode;
  isHub?: boolean;
}) {
  return (
    <PageContainer
      className={cn(
        'flex-1 pt-4 pb-section md:max-w-2xl lg:pt-0',
        isHub
          ? COLUMN_WIDTH.md
          : 'lg:grid lg:max-w-page lg:grid-cols-[14rem_minmax(0,42rem)] lg:items-start lg:gap-8',
      )}
    >
      {!isHub && <MySideNav />}
      <div className="min-w-0">{children}</div>
    </PageContainer>
  );
}
