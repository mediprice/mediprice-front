'use client';

import { useQuery } from '@tanstack/react-query';
import { ChevronRight, MapPin, ShieldAlert, UserRound } from 'lucide-react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { useEffect, useId, useRef, useState } from 'react';

import { Button } from '@/components/ui/button';
import {
  ResponsiveDialog,
  ResponsiveDialogContent,
} from '@/components/ui/responsive-dialog';
import {
  AGE_BANDS,
  type AgeBand,
  ageBandFromBirthYear,
  profileLoadState,
  type SituationContext,
  summarizeProfile,
} from '@/features/ai/context';
import { useConversation } from '@/features/ai/conversation-store';
import { useSession } from '@/features/auth/use-session';
import { LocationConsentDialog } from '@/features/map/components/location-consent-dialog';
import { useDeviceLocation } from '@/features/map/use-device-location';
import { medicalProfileQueries } from '@/features/medical-profile/queries';
import { MEDICAL_CONSENT_VERSION } from '@/features/medical-profile/schemas';
import { useMediaQuery } from '@/lib/use-media-query';
import { cn } from '@/lib/utils';

const ALLERGIES_MAX = 100;

/** 위치·나이대·알레르기 입력. 데스크톱 옆 칸과 모바일 시트가 같은 내용을 쓴다. */
function SituationFields({ isLocationNeeded }: { isLocationNeeded: boolean }) {
  const t = useTranslations('ai.situation');
  const context = useConversation((state) => state.context);
  const setContext = useConversation((state) => state.setContext);
  const { status: sessionStatus } = useSession();
  const location = useDeviceLocation({ autoLocate: false });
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

  /** 기기 위치를 잡으면 판에 넣는다. 위치를 실은 턴마다 이용 기록은 대화 쪽에서 남긴다. */
  const position = location.position;
  useEffect(() => {
    if (!position) return;
    setContext({
      ...context,
      location: { ...position, label: t('myLocation'), source: 'device' },
    });
    // 위치가 바뀔 때만 넣는다(context를 넣으면 다른 칸을 바꿀 때마다 덮어쓴다).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [position]);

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
          <MapPin aria-hidden="true" className="size-4" strokeWidth={1.75} />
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
        <label
          htmlFor={ageId}
          className="flex items-center gap-2 text-label-bold"
        >
          <UserRound aria-hidden="true" className="size-4" strokeWidth={1.75} />
          {t('age.title')}
        </label>
        <select
          id={ageId}
          value={context.ageBand ?? ''}
          onChange={(event) =>
            update({
              ageBand: (AGE_BANDS.find((band) => band === event.target.value) ??
                null) satisfies AgeBand | null,
            })
          }
          className="h-11 rounded-lg border border-border-strong bg-bg px-3 text-field"
        >
          <option value="">{t('age.unset')}</option>
          {AGE_BANDS.map((band) => (
            <option key={band} value={band}>
              {t(`age.bands.${band}`)}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-2 py-3">
        <label
          htmlFor={allergyId}
          className="flex items-center gap-2 text-label-bold"
        >
          <ShieldAlert
            aria-hidden="true"
            className="size-4"
            strokeWidth={1.75}
          />
          {t('allergy.title')}
        </label>
        <input
          id={allergyId}
          value={context.allergies}
          maxLength={ALLERGIES_MAX}
          onChange={(event) => update({ allergies: event.target.value })}
          placeholder={t('allergy.placeholder')}
          className="h-11 rounded-lg border border-border-strong bg-bg px-3 text-field placeholder:text-text-tertiary"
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

/** AI 찾기 "내 상황" 판. 데스크톱은 옆 칸 맨 위에 펼쳐 두고, 모바일은 대화 위 한 줄 요약을 누르면 시트로 연다. */
export function SituationPanel({
  placement,
}: {
  /** 같은 판을 데스크톱은 옆 칸(rail), 모바일은 대화 위(chat)에 둔다. 화면 폭에 맞는 자리에서만 그린다. */
  placement: 'chat' | 'rail';
}) {
  const t = useTranslations('ai.situation');
  const tAge = useTranslations('ai.situation.age.bands');
  const context = useConversation((state) => state.context);
  const needsLocation = useConversation((state) => state.needsLocation);
  const isDesktop = useMediaQuery('(min-width: 64rem)');
  const [isOpen, setIsOpen] = useState(false);
  const isLocationNeeded = needsLocation && !context.location;

  if (isDesktop !== (placement === 'rail')) return null;
  if (isDesktop) {
    return (
      <section
        aria-labelledby="ai-situation-title"
        className="flex flex-col rounded-xl bg-bg px-6 pt-5 pb-2 shadow-card"
      >
        <h2 id="ai-situation-title" className="text-label-bold">
          {t('title')}
        </h2>
        <p className="text-body-sm text-text-secondary">{t('description')}</p>
        <SituationFields isLocationNeeded={isLocationNeeded} />
      </section>
    );
  }

  const summary = [
    context.location?.label,
    context.ageBand && context.ageBand !== 'none'
      ? tAge(context.ageBand)
      : null,
    context.allergies.trim() ? t('allergy.has') : null,
  ].filter(Boolean);
  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className={cn(
          'flex min-h-12 w-full items-center gap-2 border-b border-hairline bg-bg py-2 px-page text-left',
          isLocationNeeded && 'bg-warning-tint',
        )}
      >
        <span className="text-label-bold">{t('title')}</span>
        <span className="min-w-0 flex-1 truncate text-body-sm text-text-secondary">
          {summary.length > 0 ? summary.join(' · ') : t('empty')}
        </span>
        <ChevronRight
          aria-hidden="true"
          className="size-4 shrink-0 text-text-tertiary"
        />
      </button>
      <ResponsiveDialog open={isOpen} onOpenChange={setIsOpen}>
        <ResponsiveDialogContent
          title={t('title')}
          description={t('description')}
        >
          <SituationFields isLocationNeeded={isLocationNeeded} />
        </ResponsiveDialogContent>
      </ResponsiveDialog>
    </>
  );
}
