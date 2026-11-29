import { describe, expect, it } from 'vitest';

import { selectionHistoryAction } from './selection-history';

describe('selectionHistoryAction', () => {
  it('목록에서 병원으로 들어가면 기록을 한 칸 쌓아 뒤로 가기가 카드를 닫게 한다', () => {
    expect(
      selectionHistoryAction({
        from: null,
        to: 'A',
        enteredWithSelection: false,
      }),
    ).toBe('push');
  });

  it('병원끼리 옮길 때는 바꿔 써서 뒤로 가기가 목록으로 바로 간다', () => {
    expect(
      selectionHistoryAction({
        from: 'A',
        to: 'B',
        enteredWithSelection: false,
      }),
    ).toBe('replace');
  });

  it('쌓아 둔 선택을 닫으면 뒤로 간다', () => {
    expect(
      selectionHistoryAction({
        from: 'A',
        to: null,
        enteredWithSelection: false,
      }),
    ).toBe('back');
  });

  it('공유 주소로 병원이 열린 채 들어왔으면 닫을 때 뒤로 가지 않고(사이트를 떠나므로) 바꿔 쓴다', () => {
    expect(
      selectionHistoryAction({
        from: 'A',
        to: null,
        enteredWithSelection: true,
      }),
    ).toBe('replace');
  });

  it('같은 병원을 다시 고르면 아무것도 하지 않는다', () => {
    expect(
      selectionHistoryAction({
        from: 'A',
        to: 'A',
        enteredWithSelection: false,
      }),
    ).toBe('none');
  });
});
