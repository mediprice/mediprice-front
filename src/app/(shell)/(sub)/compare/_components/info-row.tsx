import type { ReactNode } from 'react';

import type { ComparisonHospital } from '@/features/comparison/queries';

import { LABEL_CELL } from './price-row';

export function InfoRow({
  label,
  hospitals,
  children,
}: {
  label: string;
  hospitals: readonly ComparisonHospital[];
  children: (hospital: ComparisonHospital, index: number) => ReactNode;
}) {
  return (
    <tr className="border-b border-hairline">
      <th scope="row" className={LABEL_CELL}>
        {label}
      </th>
      {hospitals.map((hospital, index) => (
        <td
          key={hospital.ykiho}
          className="px-2.5 py-3 align-top text-body-sm text-text-primary lg:px-6 lg:py-4"
        >
          {children(hospital, index)}
        </td>
      ))}
    </tr>
  );
}
