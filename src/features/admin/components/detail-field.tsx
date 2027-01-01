import type { ReactNode } from 'react';

/** dt·dd를 내므로 dl 안에서 쓴다. */
export function DetailField({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="grid grid-cols-[6.5rem_minmax(0,1fr)] gap-3">
      <dt className="text-body-sm text-text-secondary">{label}</dt>
      <dd className="min-w-0 text-body-sm wrap-anywhere">{children}</dd>
    </div>
  );
}
