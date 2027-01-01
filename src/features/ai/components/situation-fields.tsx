'use client';

import { useQuery } from '@tanstack/react-query';
import { ChevronRight, MapPin, ShieldAlert, UserRound } from 'lucide-react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { useEffect, useId, useRef } from 'react';

import { Button } from '@/components/ui/button';
import { Chip } from '@/components/ui/chip';
import { FIELD_CLASS } from '@/components/ui/field';
import {
  AGE_BANDS,
  ageBandFromBirthYear,
  profileLoadState,
  type SituationContext,
  summarizeProfile,
} from '@/features/ai/context';
import {
  conversationStore,
  useConversation,
} from '@/features/ai/conversation-store';
import { useSession } from '@/features/auth/use-session';
import { LocationConsentDialog } from '@/features/map/components/location-consent-dialog';
import { useDeviceLocation } from '@/features/map/use-device-location';
import { medicalProfileQueries } from '@/features/medical-profile/queries';
import { MEDICAL_CONSENT_VERSION } from '@/features/medical-profile/schemas';
import { cn } from '@/lib/utils';

const ALLERGIES_MAX = 100;

/** 데스크톱 옆 칸과 모바일 시트가 같은 위치·나이대·알레르기 입력을 쓴다. */
export function SituationFields({
  isLocationNeeded,
}: {
  isLocationNeeded: boolean;
}) {
  const t = useTranslations('ai.situation');
  const context = useConversation((state) => state.context);
  const setContext = useConversation((state) => state.setContext);
  const { status: sessionStatus } = useSession();
  /** 위치는 사용자가 "현재 위치 쓰기"로 잡았을 때만 판에 넣는다(탭을 오갈 때 다시 넣지 않는다). */
  const location = useDeviceLocation({
    autoLocate: false,
    onLocated: (position) =>
      setContext({
        ...conversationStore.getState().context,
        location: { ...position, label: t('myLocation'), source: 'device' },
      }),
  });
  const profile = useQuery({
    ...medicalProfileQueries.mine(),
    enabled: sessionStatus === 'authenticated',
  });
  const loadState = profileLoadState(
    profile.data ?? null,
    MEDICAL_CONSENT_VERSION,
  );
  const ageId = useId();
  const allergyId = useId();
  const locationRow = useRef<HTMLDivElement>(null);
  const update = (next: Partial<SituationContext>) =>
    setContext({ ...context, ...next });

  useEffect(() => {
    if (isLocationNeeded) locationRow.current?.focus();
  }, [isLocationNeeded]);

  const hasHealth = summarizeProfile(context) !== null;
  return (
    <div className="flex flex-col divide-y divide-hairline">
      <div
        ref={locationRow}
        tabIndex={-1}
        className={cn(
          'flex flex-col gap-2 py-3 outline-none',
          isLocationNeeded &&
            !context.location &&
            '-mx-2 rounded-lg bg-warning-tint px-2',
        )}
      >
        <p className="flex items-center gap-2 text-label-bold">
          <MapPin aria-hidden="true" className="size-4" />
          {t('location.title')}
        </p>
        {context.location ? (
          <div className="flex items-center justify-between gap-2">
            <span className="text-body">{context.location.label}</span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => update({ location: null })}
            >
              {t('clear')}
            </Button>
          </div>
        ) : (
          <>
            {isLocationNeeded && (
              <p className="text-body-sm text-warning">
                {t('location.needed')}
              </p>
            )}
            {sessionStatus === 'anonymous' ? (
              <p className="text-body-sm text-text-secondary">
                {t('location.anonymous')}
              </p>
            ) : (
              <Button
                variant="tint"
                size="sm"
                isLoading={location.isLocating}
                disabled={location.status === 'denied'}
                onClick={location.requestLocation}
                className="w-fit"
              >
                {t('location.useDevice')}
              </Button>
            )}
            {location.status === 'denied' && (
              <p className="text-body-sm text-text-secondary">
                {t('location.denied')}
              </p>
            )}
          </>
        )}
      </div>

      <div className="flex flex-col gap-2 py-3">
        <p id={ageId} className="flex items-center gap-2 text-label-bold">
          <UserRound aria-hidden="true" className="size-4" />
          {t('age.title')}
        </p>
        {/* 나이대는 몇 개 안 돼 목록 대신 칩으로 바로 고르고, 다시 누르면 선택이 풀린다. */}
        <div
          role="group"
          aria-labelledby={ageId}
          className="flex flex-wrap gap-2"
        >
          {AGE_BANDS.map((band) => {
            const isChecked = context.ageBand === band;
            return (
              <Chip
                key={band}
                type="button"
                selected={isChecked}
                onClick={() => update({ ageBand: isChecked ? null : band })}
              >
                {t(`age.bands.${band}`)}
              </Chip>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col gap-2 py-3">
        <label
          htmlFor={allergyId}
          className="flex items-center gap-2 text-label-bold"
        >
          <ShieldAlert aria-hidden="true" className="size-4" />
          {t('allergy.title')}
        </label>
        <input
          id={allergyId}
          value={context.allergies}
          maxLength={ALLERGIES_MAX}
          onChange={(event) => update({ allergies: event.target.value })}
          placeholder={t('allergy.placeholder')}
          className={cn(FIELD_CLASS, 'h-11 px-3')}
        />
        {loadState === 'ready' && profile.data && (
          <Button
            variant="tint"
            size="sm"
            className="w-fit"
            onClick={() =>
              update({
                ageBand: ageBandFromBirthYear(
                  profile.data?.birthYear ?? null,
                  new Date(),
                ),
                allergies: (profile.data?.allergies ?? '').slice(
                  0,
                  ALLERGIES_MAX,
                ),
              })
            }
          >
            {t('allergy.loadProfile')}
          </Button>
        )}
        {loadState === 'needsReconsent' && (
          <Link
            href="/my/medical-profile"
            className="inline-flex min-h-11 w-fit items-center gap-1 text-label text-primary-text hover:underline"
          >
            {t('allergy.reconsent')}
            <ChevronRight aria-hidden="true" className="size-4" />
          </Link>
        )}
      </div>

      {hasHealth && (
        <p className="py-3 text-caption text-text-tertiary">
          {t('healthNotice')}
        </p>
      )}
      <LocationConsentDialog {...location.consentDialog} />
    </div>
  );
}
