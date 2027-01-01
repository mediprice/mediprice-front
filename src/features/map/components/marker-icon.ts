import type { LatLng } from '@/features/map/map-geo';
import { cn } from '@/lib/utils';

/** place는 병원이 아니라 사용자가 말한 장소(기준점)라 늘 이름 알약으로 보이고 고를 수 없다. */
type MapMarkerKind = 'price' | 'noPrice' | 'plain' | 'place';

export type MapMarker = {
  id: string;
  position: LatLng;
  kind: MapMarkerKind;
  /** 알약에 보일 문구로, 번역한 문자열을 넘긴다. */
  label: string;
  /** plain 점 안에 쓸 목록 순번이다. */
  badge?: string;
};

/** label: 글자 알약(항목이 없으면 점), dot: 겹쳐서 점으로 줄임, hover: 마우스를 올림, selected: 목록과 함께 고른 것. */
export type MarkerDisplay = 'label' | 'dot' | 'hover' | 'selected';

/** 점의 가운데가 병원 위치라 글자 알약 상태에서도 점은 그대로 두고 알약을 위에 띄운다. */
const DOT =
  'absolute top-0 left-0 block size-4 -translate-1/2 cursor-pointer rounded-full border-2 border-bg shadow-card';

/** 알약과 꼬리를 ::before·::after로 그려 포인터 아래 요소가 바뀌지 않게 한다(mouseover·mouseout 반복 방지). */
const PIN = [
  'text-caption-bold whitespace-nowrap tabular-nums',
  'before:absolute before:bottom-[calc(100%+0.5rem)] before:left-1/2 before:inline-flex before:min-h-8 before:-translate-x-1/2 before:items-center before:rounded-full before:border before:px-3 before:shadow-card before:content-[attr(data-label)]',
  'after:absolute after:bottom-[calc(100%+0.1875rem)] after:left-1/2 after:size-2.5 after:-translate-x-1/2 after:rotate-45 after:border-r after:border-b',
].join(' ');

const PIN_KIND: Record<MapMarkerKind, string> = {
  price:
    'text-text-primary before:border-border before:bg-bg after:border-border after:bg-bg',
  noPrice:
    'text-text-secondary before:border-dashed before:border-border-strong before:bg-bg after:border-border-strong after:bg-bg',
  plain:
    'text-text-primary before:border-border before:bg-bg after:border-border after:bg-bg',
  place:
    'cursor-default text-bg before:border-text-primary before:bg-text-primary after:border-text-primary after:bg-text-primary',
};
const DOT_KIND: Record<MapMarkerKind, string> = {
  price: 'bg-primary',
  noPrice: 'bg-text-tertiary',
  plain: 'bg-primary',
  place: 'bg-text-primary',
};

/** 고른 핀은 색과 함께 크기·테두리 고리로도 구분한다(색만으로 구분하지 않음). */
const HOVER =
  'text-primary-text before:border-primary before:shadow-float after:border-primary';

const BADGE =
  'absolute top-0 left-0 flex size-6 -translate-1/2 cursor-pointer items-center justify-center rounded-full border-2 border-bg bg-primary text-caption-bold text-on-primary tabular-nums shadow-float';

type MarkerContentInput = {
  kind: MapMarkerKind;
  label: string;
  badge?: string;
  display: MarkerDisplay;
};

/** label은 알약(data-label), text는 요소 안 글자(배지 숫자)다. */
export function markerContentOf({
  kind,
  label,
  badge,
  display,
}: MarkerContentInput): { className: string; label?: string; text?: string } {
  /** 고른 병원은 이름이 옆 패널·목록에 있어 지도에는 핀(globals.css marker-pin)만 찍는다. */
  if (display === 'selected' && kind !== 'place') {
    return { className: 'marker-pin' };
  }
  if (badge && kind === 'plain' && display !== 'selected') {
    return {
      className: cn(BADGE, display === 'hover' && 'ring-2 ring-primary'),
      text: badge,
    };
  }
  if (
    kind !== 'place' &&
    (display === 'dot' || (kind === 'plain' && display === 'label'))
  ) {
    return { className: cn(DOT, DOT_KIND[kind]) };
  }
  return {
    className: cn(
      DOT,
      DOT_KIND[kind],
      PIN,
      PIN_KIND[kind],
      kind !== 'place' && display === 'hover' && HOVER,
    ),
    label,
  };
}

/** 문구는 속성·textContent로만 넣어 HTML로 해석되지 않게 한다. */
export function createMarkerContent(input: MarkerContentInput) {
  const { className, label, text } = markerContentOf(input);
  const element = document.createElement('span');
  /** 같은 내용이 목록에 있어 스크린 리더에서는 숨긴다. */
  element.setAttribute('aria-hidden', 'true');
  element.dataset.display = input.display;
  element.className = className;
  if (label !== undefined) element.dataset.label = label;
  if (text !== undefined) element.textContent = text;
  return element;
}
