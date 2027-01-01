'use client';

import { ChevronLeft } from 'lucide-react';
import type { ReactNode } from 'react';

export function PanelBackButton({
  onClick,
  children,
}: {
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="-ml-2 flex min-h-11 items-center gap-1 self-start rounded-full px-2 text-label text-text-secondary hover:bg-surface active:bg-surface"
    >
      <ChevronLeft aria-hidden="true" className="size-5" />
      {children}
    </button>
  );
}
