'use client';

import { ChevronRight } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import {
  type HospitalOffering,
  offeringDetail,
  offeringTitle,
} from '@/features/hospitals/offerings';

import { OfferingPriceText } from './offering-price-text';

/** 병원에 따라 항목이 수백 개라 한 분류에서 이만큼만 먼저 보여 준다. */
const GROUP_PREVIEW = 5;

export function OfferingGroup({
  name,
  offerings,
  onSelect,
}: {
  name: string;
  offerings: HospitalOffering[];
  onSelect: (code: string) => void;
}) {
  const t = useTranslations('map.hospital');
  const [isOpen, setIsOpen] = useState(false);
  const shown = isOpen ? offerings : offerings.slice(0, GROUP_PREVIEW);
  const hidden = offerings.length - shown.length;
  return (
    <section className="flex flex-col">
      <h4 className="pb-1 text-label-bold text-text-secondary">{name}</h4>
      <ul className="divide-y divide-hairline">
        {shown.map((offering) => (
          <li key={offering.npayCode}>
            <button
              type="button"
              onClick={() => onSelect(offering.npayCode)}
              className="-mx-2 flex w-[calc(100%+1rem)] items-center gap-3 rounded-xl px-2 py-3 text-left hover:bg-surface active:bg-surface"
            >
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="text-body break-keep">
                  {offeringTitle(offering)}
                </span>
                {offeringDetail(offering) && (
                  <span className="text-caption text-text-tertiary">
                    {offeringDetail(offering)}
                  </span>
                )}
              </span>
              <span className="shrink-0 text-right text-label-bold tabular-nums">
                <OfferingPriceText offering={offering} />
              </span>
              <ChevronRight
                aria-hidden="true"
                className="size-5 shrink-0 text-text-tertiary"
              />
            </button>
          </li>
        ))}
      </ul>
      {(hidden > 0 || isOpen) && offerings.length > GROUP_PREVIEW && (
        <button
          type="button"
          aria-expanded={isOpen}
          onClick={() => setIsOpen((value) => !value)}
          className="min-h-11 self-start text-label text-primary-text hover:underline"
        >
          {isOpen ? t('showFewer') : t('showMore', { count: hidden })}
        </button>
      )}
    </section>
  );
}
