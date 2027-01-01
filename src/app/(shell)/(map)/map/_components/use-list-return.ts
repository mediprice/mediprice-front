'use client';

import { useEffect, useRef } from 'react';

/** 같은 내용이 모바일·데스크톱용으로 둘 있을 때(하나는 숨김) 보이는 쪽에 포커스를 둔다. */
function focusVisible(selector: string) {
  const target = [...document.querySelectorAll<HTMLElement>(selector)].find(
    (element) => element.offsetParent !== null,
  );
  target?.focus({ preventScroll: true });
}

/** 목록으로 돌아오면 병원으로 들어갈 때의 스크롤 자리와 누른 줄의 포커스를 되살린다. */
export function useListReturn(
  selectedId: string | null,
  scroller: HTMLDivElement | null,
) {
  const listReturn = useRef<{ scrollTop: number; rowId: string } | null>(null);
  const previousId = useRef(selectedId);

  useEffect(() => {
    const previous = previousId.current;
    previousId.current = selectedId;
    if (previous === selectedId || !scroller) return;
    requestAnimationFrame(() => {
      if (selectedId) {
        scroller.scrollTo({ top: 0 });
        focusVisible('[data-hospital-title]');
        return;
      }
      const saved = listReturn.current;
      listReturn.current = null;
      if (!saved) return;
      scroller.scrollTo({ top: saved.scrollTop });
      focusVisible(`[data-row-id="${CSS.escape(saved.rowId)}"]`);
    });
  }, [selectedId, scroller]);

  /** 목록에서 병원으로 들어가는 순간에만 부른다. */
  return (rowId: string) => {
    if (scroller) listReturn.current = { scrollTop: scroller.scrollTop, rowId };
  };
}
