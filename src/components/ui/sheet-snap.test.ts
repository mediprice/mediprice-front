import { describe, expect, it } from 'vitest';

import {
  nextSnapOnTap,
  settleSnap,
  sheetTop,
  shouldDragSheet,
  stepSnap,
} from './sheet-snap';

const layout = { height: 800, peek: 120, halfRatio: 0.5 };

describe('sheetTop', () => {
  it('높이마다 시트 윗변 위치를 컨테이너 위에서부터 잰다', () => {
    expect(sheetTop('full', layout)).toBe(0);
    expect(sheetTop('half', layout)).toBe(400);
    expect(sheetTop('peek', layout)).toBe(680);
  });

  it('머리가 반 높이보다 크면 숨김이 반보다 위로 올라가지 않는다', () => {
    expect(sheetTop('peek', { ...layout, peek: 500 })).toBe(400);
  });
});

describe('settleSnap', () => {
  it('천천히 놓으면 가장 가까운 높이에 붙는다', () => {
    expect(settleSnap({ top: 390, velocity: 0, layout })).toBe('half');
    expect(settleSnap({ top: 650, velocity: 0, layout })).toBe('peek');
    expect(settleSnap({ top: 40, velocity: 0, layout })).toBe('full');
  });

  it('빠르게 튕기면 그 방향의 다음 높이로 간다', () => {
    expect(settleSnap({ top: 500, velocity: 0.8, layout })).toBe('peek');
    expect(settleSnap({ top: 500, velocity: -0.8, layout })).toBe('half');
    expect(settleSnap({ top: 300, velocity: -0.8, layout })).toBe('full');
    expect(settleSnap({ top: 300, velocity: 0.8, layout })).toBe('half');
  });
});

describe('shouldDragSheet', () => {
  it('넓은 화면에서 시트를 풀어 둔(static) 때는 어떤 손짓도 가져가지 않는다', () => {
    expect(
      shouldDragSheet({ scrollTop: 0, deltaY: 20, snap: 'half', docked: true }),
    ).toBe(false);
    expect(
      shouldDragSheet({
        scrollTop: 0,
        deltaY: -20,
        snap: 'peek',
        docked: true,
      }),
    ).toBe(false);
  });

  it('내용이 맨 위일 때 아래로 끌면 시트가 내려간다', () => {
    expect(shouldDragSheet({ scrollTop: 0, deltaY: 20, snap: 'full' })).toBe(
      true,
    );
  });

  it('내용이 스크롤되어 있으면 아래로 끌어도 스크롤만 한다', () => {
    expect(shouldDragSheet({ scrollTop: 40, deltaY: 20, snap: 'full' })).toBe(
      false,
    );
  });

  it('다 펼치기 전에 위로 끌면 시트부터 올린다', () => {
    expect(shouldDragSheet({ scrollTop: 0, deltaY: -20, snap: 'half' })).toBe(
      true,
    );
    expect(shouldDragSheet({ scrollTop: 0, deltaY: -20, snap: 'peek' })).toBe(
      true,
    );
  });

  it('다 펼친 뒤 위로 끌면 내용을 스크롤한다', () => {
    expect(shouldDragSheet({ scrollTop: 0, deltaY: -20, snap: 'full' })).toBe(
      false,
    );
  });
});

describe('nextSnapOnTap / stepSnap', () => {
  it('손잡이를 누르면 한 단계씩 오르고 맨 위에서는 숨김으로 내려간다', () => {
    expect(nextSnapOnTap('peek')).toBe('half');
    expect(nextSnapOnTap('half')).toBe('full');
    expect(nextSnapOnTap('full')).toBe('peek');
  });

  it('화살표 키는 끝에서 멈춘다', () => {
    expect(stepSnap('full', 1)).toBe('full');
    expect(stepSnap('peek', -1)).toBe('peek');
    expect(stepSnap('half', -1)).toBe('peek');
  });
});
