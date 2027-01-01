import { useTranslations } from 'next-intl';

import type { ComparisonHospital } from '@/features/comparison/queries';
import { DirectionsButton } from '@/features/hospitals/components/directions-button';
import { toTelHref } from '@/features/hospitals/detail-links';
import { formatLocation } from '@/features/regions/format-location';

import { InfoRow } from './info-row';

export function HospitalInfoRows({
  hospitals,
}: {
  hospitals: readonly ComparisonHospital[];
}) {
  const t = useTranslations('comparison.table');

  return (
    <>
      <InfoRow label={t('region')} hospitals={hospitals}>
        {(hospital) =>
          formatLocation(hospital.sidoName, hospital.sgguName) || <None />
        }
      </InfoRow>
      <InfoRow label={t('address')} hospitals={hospitals}>
        {(hospital) => (
          <div className="flex flex-col items-start gap-2">
            {hospital.address ? (
              <span title={hospital.address} className="line-clamp-2">
                {hospital.address}
              </span>
            ) : (
              <None />
            )}
            <DirectionsButton
              name={hospital.name}
              query={hospital.address ?? hospital.name}
              position={null}
              className="z-0"
            />
          </div>
        )}
      </InfoRow>
      <InfoRow label={t('phone')} hospitals={hospitals}>
        {(hospital) => {
          const tel = toTelHref(hospital.phone);
          return tel && hospital.phone ? (
            <a
              href={tel}
              className="-my-3 inline-flex min-h-11 items-center whitespace-nowrap text-primary-text tabular-nums underline-offset-4 hover:underline"
            >
              {hospital.phone}
            </a>
          ) : (
            <None />
          );
        }}
      </InfoRow>
    </>
  );
}

function None() {
  const t = useTranslations('comparison.table');
  return <span className="text-text-tertiary">{t('none')}</span>;
}
