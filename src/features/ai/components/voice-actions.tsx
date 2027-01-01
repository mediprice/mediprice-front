import type { ReactNode } from 'react';

export function VoiceActions({ children }: { children: ReactNode }) {
  return (
    <div className="grid auto-cols-fr grid-flow-col gap-2 lg:flex lg:justify-end">
      {children}
    </div>
  );
}
