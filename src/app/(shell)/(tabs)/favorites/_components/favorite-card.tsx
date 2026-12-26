import { Phone } from 'lucide-react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import { Tag } from '@/components/ui/tag';
import { CompareToggle } from '@/features/comparison/components/compare-toggle';
import { FavoriteButton } from '@/features/favorites/components/favorite-button';
import type { FavoriteHospital } from '@/features/favorites/queries';
import { HospitalIdentity } from '@/features/hospitals/components/hospital-identity';
import { toTelHref } from '@/features/hospitals/detail-links';
import { cn } from '@/lib/utils';

/** 줄 전체가 병원 상세 링크다(이름 링크를 줄 크기로 넓힌다). 하트·비교 담기·전화는 링크 위에 따로 놓인다. */
export function FavoriteCard({
  favorite,
  onRemove,
}: {
  favorite: FavoriteHospital;
  /** 하트를 누르면 부모가 빼고 되돌리기를 띄운다. */
  onRemove: () => void;
}) {
  const t = useTranslations('library.favorites');
  const isAvailable = favorite.available;
  const name = favorite.name ?? t('unavailableName');
  const meta = [favorite.className, favorite.address]
    .filter(Boolean)
    .join(' · ');
  const tel = isAvailable ? toTelHref(favorite.phone) : null;

  return (
    <article
      className={cn(
        'relative -mx-2 flex flex-col gap-2.5 rounded-xl px-2 py-3.5',
        isAvailable && 'hover:bg-surface has-[a:active]:bg-surface',
      )}
    >
      <div className="flex flex-1 items-start gap-1">
        <HospitalIdentity
          as="h3"
          className="flex-1 pt-0.5"
          nameClassName={cn(!isAvailable && 'text-text-secondary')}
          name={
            isAvailable ? (
              <Link
                href={`/hospitals/${encodeURIComponent(favorite.ykiho)}`}
                className="rounded-sm after:absolute after:inset-0 after:rounded-xl"
              >
                {name}
              </Link>
            ) : (
              name
            )
          }
          meta={meta || undefined}
        >
          {!isAvailable && (
            <p className="mt-1 flex flex-wrap items-center gap-2">
              <Tag>{t('unavailable')}</Tag>
              <span className="text-caption text-text-tertiary">
                {t('unavailableHint')}
              </span>
            </p>
          )}
        </HospitalIdentity>
        <FavoriteButton
          ykiho={favorite.ykiho}
          hospital={{ ...favorite, name }}
          variant="icon"
          onToggle={(isFavorite) => {
            if (!isFavorite) onRemove();
          }}
          className="relative -mt-2.5 -mr-2.5 shrink-0"
        />
      </div>
      {isAvailable && (
        <div className="relative z-10 flex w-fit flex-wrap gap-2">
          <CompareToggle
            ykiho={favorite.ykiho}
            name={name}
            className="relative"
          />
          {tel && (
            <Button
              asChild
              variant="outline"
              size="sm"
              className="relative z-10"
            >
              <a
                href={tel}
                aria-label={t('callLabel', {
                  name,
                  phone: favorite.phone ?? '',
                })}
              >
                <Phone aria-hidden="true" />
                {t('call')}
              </a>
            </Button>
          )}
        </div>
      )}
    </article>
  );
}
