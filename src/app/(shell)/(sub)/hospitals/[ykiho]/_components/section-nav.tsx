'use client';

import { useTranslations } from 'next-intl';
import { type MouseEvent, useEffect, useRef, useState } from 'react';

import { cn } from '@/lib/utils';

import { activeSection, type SectionId, SECTIONS } from './active-section';

/** 시트 안에서는 그 스크롤 영역만 움직인다. scrollIntoView는 시트를 감싼 상자까지 밀어 시트 머리가 화면 밖으로 나간다. */
export function scrollWithin(
  root: HTMLElement | null,
  target: HTMLElement,
  block: 'start' | 'center',
) {
  if (!root || getComputedStyle(root).overflowY === 'visible') {
    target.scrollIntoView({ block });
    return;
  }
  const rootBox = root.getBoundingClientRect();
  const box = target.getBoundingClientRect();
  const offset =
    block === 'start'
      ? parseFloat(getComputedStyle(target).scrollMarginTop) || 0
      : (rootBox.height - box.height) / 2;
  root.scrollTop += box.top - rootBox.top - offset;
}

/**
 * 구역 바로가기. 상단 바 아래에 붙어 있고, 화면 위쪽에 걸친 구역을 현재 위치로 표시한다.
 * 누르면 기록을 쌓지 않고 그 구역으로 스크롤과 포커스만 옮긴다(뒤로 가기가 이전 화면으로 바로 가게).
 */
export function SectionNav({
  scrollRoot = null,
}: {
  /** 모바일 시트처럼 창이 아닌 요소 안에서 스크롤할 때 그 요소. 없으면 창 스크롤이다. */
  scrollRoot?: HTMLElement | null;
}) {
  const t = useTranslations('hospitals.detail.nav');
  const [active, setActive] = useState<SectionId>('prices');

  const navRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  /** 탭으로 옮긴 직후의 스크롤이 현재 위치를 다른 구역으로 덮어쓰지 않게 잠깐 고정한다. */
  const pinnedUntil = useRef(0);

  useEffect(() => {
    /** 데스크톱은 같은 요소가 스크롤하지 않고(overflow visible) 창이 스크롤한다. */
    const root =
      scrollRoot && getComputedStyle(scrollRoot).overflowY !== 'visible'
        ? scrollRoot
        : null;
    const update = () => {
      if (performance.now() < pinnedUntil.current) return;
      const line = (navRef.current?.getBoundingClientRect().bottom ?? 0) + 16;
      const atEnd = root
        ? root.scrollTop + root.clientHeight >= root.scrollHeight - 4
        : window.innerHeight + window.scrollY >=
          document.documentElement.scrollHeight - 4;
      const tops = Object.fromEntries(
        SECTIONS.map((id) => [
          id,
          document.getElementById(id)?.getBoundingClientRect().top ?? null,
        ]),
      ) as Record<SectionId, number | null>;
      setActive(activeSection({ tops, line, atEnd }));
    };
    update();
    const target: HTMLElement | Window = root ?? window;
    target.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      target.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [scrollRoot]);

  /** 글자가 커서 탭 줄이 옆으로 넘치면 켜진 탭이 보이게 줄을 민다. */
  useEffect(() => {
    const list = listRef.current;
    const link = list?.querySelector<HTMLElement>('[aria-current]');
    if (!list || !link) return;
    const left = link.offsetLeft - list.offsetLeft;
    const right = left + link.offsetWidth;
    if (left < list.scrollLeft) list.scrollLeft = left;
    else if (right > list.scrollLeft + list.clientWidth)
      list.scrollLeft = right - list.clientWidth;
  }, [active]);

  function jumpTo(event: MouseEvent<HTMLAnchorElement>, id: SectionId) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
      return;
    const section = document.getElementById(id);
    if (!section) return;
    event.preventDefault();
    scrollWithin(scrollRoot, section, 'start');
    if (!section.hasAttribute('tabindex'))
      section.setAttribute('tabindex', '-1');
    section.focus({ preventScroll: true });
    window.history.replaceState(window.history.state, '', `#${id}`);
    pinnedUntil.current = event.timeStamp + 500;
    setActive(id);
  }

  return (
    <nav
      ref={navRef}
      aria-label={t('label')}
      className={cn(
        'sticky z-(--z-header)',
        scrollRoot
          ? 'top-0'
          : 'top-[calc(var(--spacing-top-bar)+env(safe-area-inset-top,0px))]',
        '-mx-(--page-gutter) border-b border-border bg-bg px-(--page-gutter) lg:top-top-nav lg:mx-0 lg:px-0',
      )}
    >
      <ul
        ref={listRef}
        className="flex [scrollbar-width:none] overflow-x-auto lg:gap-8 lg:overflow-visible"
      >
        {SECTIONS.map((id) => (
          <li key={id} className="flex-1 shrink-0 lg:flex-none">
            <a
              href={`#${id}`}
              onClick={(event) => jumpTo(event, id)}
              aria-current={active === id ? 'location' : undefined}
              className={cn(
                'relative flex min-h-12 min-w-11 items-center justify-center px-3 text-label whitespace-nowrap text-text-secondary -outline-offset-4 hover:text-text-primary lg:justify-start lg:px-0',
                'after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:rounded-full after:bg-primary after:opacity-0',
                'aria-[current=location]:text-label-bold aria-[current=location]:text-primary-text aria-[current=location]:after:opacity-100',
              )}
            >
              {t(id)}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
