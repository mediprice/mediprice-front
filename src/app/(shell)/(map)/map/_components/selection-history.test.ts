import { describe, expect, it } from 'vitest';

import { selectionHistoryAction } from './selection-history';

describe('selectionHistoryAction', () => {
  it('목록에서 병원으로 들어가면 기록을 한 칸 쌓아 뒤로 가기가 카드를 닫게 한다', () => {
    expect(
      selectionHistoryAction({
        from: null,
        to: 'A',
        hasPushed: false,
      }),
    ).toBe('push');
  });

  it('병원끼리 옮길 때는 바꿔 써서 뒤로 가기가 목록으로 바로 간다', () => {
    expect(
      selectionHistoryAction({
        from: 'A',
        to: 'B',
        hasPushed: false,
      }),
    ).toBe('replace');
  });

  it('쌓아 둔 선택을 닫으면 뒤로 간다', () => {
    expect(
      selectionHistoryAction({
        from: 'A',
        to: null,
        hasPushed: true,
      }),
    ).toBe('back');
  });

  it('직접 쌓은 기록이 없으면(공유 주소로 열린 채 들어왔거나 항목을 지워 주소를 바꿨으면) 닫을 때 뒤로 가지 않고 바꿔 쓴다', () => {
    expect(
      selectionHistoryAction({
        from: 'A',
        to: null,
        hasPushed: false,
      }),
    ).toBe('replace');
  });

  it('같은 병원을 다시 고르면 아무것도 하지 않는다', () => {
    expect(
      selectionHistoryAction({
        from: 'A',
        to: 'A',
        hasPushed: false,
      }),
    ).toBe('none');
  });
});
