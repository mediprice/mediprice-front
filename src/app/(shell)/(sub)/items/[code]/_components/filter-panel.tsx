'use client';

import { useQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { type ReactNode, useId } from 'react';

import { SegmentedControl } from '@/components/ui/segmented-control';
import { Select, type SelectOption } from '@/components/ui/select';
import { isPricedInstitution } from '@/features/institutions/price-institutions';
import { institutionQueries } from '@/features/institutions/queries';
import {
  type PriceFilters,
  sgguSidoOf,
  withRegion,
} from '@/features/npay/price-filters';
import { regionQueries } from '@/features/regions/queries';
import { SERVICE_REGIONS } from '@/features/regions/service-region';

/** 지역·시군구·종별 입력. 값은 부모가 쥔다(데스크톱 열은 바로 적용, 모바일 시트는 임시 선택). */
export function FilterPanel({
  value,
  onChange,
}: {
  value: PriceFilters;
  onChange: (next: PriceFilters) => void;
}) {
  const t = useTranslations('items');
  const tRegion = useTranslations('common.region');
  const id = useId();
  const sidoCode = sgguSidoOf(value.region);
  const sggu = useQuery({
    ...regionQueries.sggu(sidoCode ?? ''),
    enabled: sidoCode !== undefined,
    select: (list) =>
      list.toSorted((a, b) => a.name.localeCompare(b.name, 'ko')),
  });
  const institutionTypes = useQuery(institutionQueries.types());

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <p id={`${id}-region`} className="text-label-bold">
          {t('filters.region')}
        </p>
        <SegmentedControl
          aria-labelledby={`${id}-region`}
          name={`${id}-region`}
          value={value.region}
          options={SERVICE_REGIONS.map((region) => ({
            value: region,
            label: tRegion(region),
          }))}
          onValueChange={(region) => onChange(withRegion(value, region))}
        />
      </div>

      <FilterSelect
        label={t('filters.sggu')}
        hint={
          sidoCode
            ? undefined
            : t.rich('filters.sgguNeedsRegion', {
                nowrap: (chunks) => (
                  <span className="whitespace-nowrap">{chunks}</span>
                ),
              })
        }
        status={
          !sidoCode
            ? undefined
            : sggu.isPending
              ? t('filters.loading')
              : sggu.isError
                ? t('filters.loadError')
                : undefined
        }
        disabled={!sggu.data}
        value={value.sggu ?? ''}
        onValueChange={(next) =>
          onChange({ ...value, sggu: next || undefined })
        }
        options={[
          { value: '', label: t('filters.sgguAll') },
          ...(sggu.data?.map((item) => ({
            value: item.code,
            label: item.name,
          })) ?? []),
        ]}
      />

      <FilterSelect
        label={t('filters.institution')}
        status={
          institutionTypes.isPending
            ? t('filters.loading')
            : institutionTypes.isError
              ? t('filters.loadError')
              : undefined
        }
        disabled={!institutionTypes.data}
        value={value.institution ?? ''}
        onValueChange={(next) =>
          onChange({ ...value, institution: next || undefined })
        }
        options={[
          { value: '', label: t('filters.institutionAll') },
          ...(institutionTypes.data
            ?.filter((item) => isPricedInstitution(item.code))
            .map((item) => ({ value: item.code, label: item.name })) ?? []),
        ]}
      />
    </div>
  );
}

function FilterSelect({
  label,
  hint,
  status,
  value,
  onValueChange,
  options,
  disabled,
}: {
  label: string;
  hint?: ReactNode;
  status?: string;
  value: string;
  onValueChange: (value: string) => void;
  options: readonly SelectOption[];
  disabled?: boolean;
}) {
  const id = useId();
  const describedBy = [hint && `${id}-hint`, status && `${id}-status`]
    .filter(Boolean)
    .join(' ');
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-label-bold">
        {label}
      </label>
      <Select
        id={id}
        aria-describedby={describedBy || undefined}
        value={value}
        onValueChange={onValueChange}
        options={options}
        disabled={disabled}
      />
      {hint && (
        <p id={`${id}-hint`} className="text-body-sm text-text-tertiary">
          {hint}
        </p>
      )}
      {status && (
        <p
          id={`${id}-status`}
          role="status"
          className="text-body-sm text-text-tertiary"
        >
          {status}
        </p>
      )}
    </div>
  );
}
