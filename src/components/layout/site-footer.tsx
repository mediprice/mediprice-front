import { ExternalLink } from 'lucide-react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { type ReactNode, useId } from 'react';

import { LEGAL_FACTS } from '@/config/legal';
import { cn } from '@/lib/utils';

import { PageContainer } from './page-container';

const GITHUB_URL = 'https://github.com/mediprice';

/** 개인정보 처리방침은 다른 정책과 구별되게 굵게 쓰는 것이 관례다. */
const POLICY_LINKS = [
  { key: 'terms', href: '/terms', emphasized: false },
  { key: 'privacy', href: '/privacy', emphasized: true },
  { key: 'locationTerms', href: '/location-terms', emphasized: false },
  { key: 'reviewPolicy', href: '/policy/reviews', emphasized: false },
] as const;

/** 운영자 정보 중 정하지 않은 값(null)은 줄째 숨긴다. 법적 문서에서는 "운영자 확정 필요"로 보인다. */
function OperatorInfo() {
  const t = useTranslations('common.footer');
  const { operator, privacyOfficer } = LEGAL_FACTS;
  const officerContact = privacyOfficer.email ?? (privacyOfficer.phone || null);
  const lines = [
    operator.name && {
      key: 'operator',
      content: t('operator', { name: operator.name }),
    },
    privacyOfficer.name && {
      key: 'officer',
      content: officerContact
        ? t('officerContact', {
            name: privacyOfficer.name,
            contact: officerContact,
          })
        : t('officer', { name: privacyOfficer.name }),
    },
  ].filter((line) => !!line);

  if (lines.length === 0) return null;
  return (
    <address className="text-caption text-text-tertiary not-italic">
      <ul aria-label={t('operatorInfo')} className="flex flex-wrap gap-x-4">
        {lines.map((line) => (
          <li key={line.key} className="wrap-anywhere">
            {line.content}
          </li>
        ))}
      </ul>
    </address>
  );
}

const SERVICE_LINKS = [
  { key: 'search', href: '/search' },
  { key: 'map', href: '/map' },
  { key: 'ai', href: '/ai' },
] as const;

const LINK_CLASS =
  'inline-flex min-h-11 items-center gap-1 text-label text-text-secondary sm:whitespace-nowrap hover:text-text-primary hover:underline lg:min-h-9';

function FooterGroup({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  const id = useId();
  return (
    <nav aria-labelledby={id} className="min-w-0 sm:shrink-0">
      <h2 id={id} className="text-caption-strong text-text-tertiary">
        {title}
      </h2>
      <ul className="mt-1 flex flex-col">{children}</ul>
    </nav>
  );
}

/**
 * 위는 서비스 소개와 링크 묶음(서비스, 약관·정책, 문의), 아래는 데이터 출처와 운영자 정보다.
 * className은 하단 탭바 높이만큼 아래 여백을 줄 때 쓴다(회색 바탕이 끝까지 이어지게).
 */
export function SiteFooter({
  className,
  settings,
}: {
  className?: string;
  /** 설정 묶음의 줄들(화면 모드, 앱 설치). 도메인 코드라 쓰는 쪽이 넘긴다. */
  settings: ReactNode;
}) {
  const t = useTranslations('common.footer');
  const tBrand = useTranslations('common');
  const { email } = LEGAL_FACTS.operator;
  return (
    <footer className={cn('border-t border-hairline bg-surface', className)}>
      <PageContainer className="py-10">
        <div className="grid gap-8 xl:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] xl:gap-12">
          <div className="flex flex-col gap-2">
            <p className="text-subheading text-text-primary">
              {tBrand('brand')}
            </p>
            <p className="max-w-sm text-body-sm text-text-secondary">
              {t('tagline')}
            </p>
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:flex sm:flex-wrap sm:gap-x-12 xl:justify-between">
            <FooterGroup title={t('serviceTitle')}>
              {SERVICE_LINKS.map((link) => (
                <li key={link.key}>
                  <Link href={link.href} className={LINK_CLASS}>
                    {t(`service.${link.key}`)}
                  </Link>
                </li>
              ))}
            </FooterGroup>
            <FooterGroup title={t('policies')}>
              {POLICY_LINKS.map((link) => (
                <li key={link.key}>
                  <Link
                    href={link.href}
                    className={cn(
                      LINK_CLASS,
                      link.emphasized && 'text-label-bold text-text-primary',
                    )}
                  >
                    {t(link.key)}
                  </Link>
                </li>
              ))}
            </FooterGroup>
            <FooterGroup title={t('contactTitle')}>
              {email && (
                <li>
                  <a href={`mailto:${email}`} className={LINK_CLASS}>
                    {email}
                  </a>
                </li>
              )}
              <li>
                <a
                  href={GITHUB_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={LINK_CLASS}
                >
                  {t('github')}
                  <ExternalLink aria-hidden="true" className="size-4" />
                  <span className="sr-only">{t('newTab')}</span>
                </a>
              </li>
            </FooterGroup>
            <FooterGroup title={t('settings.title')}>{settings}</FooterGroup>
          </div>
        </div>
        <div className="mt-8 flex flex-col gap-1 border-t border-hairline pt-6 text-caption text-text-tertiary">
          <p>{t('source')}</p>
          <p>{t('notice')}</p>
          <OperatorInfo />
          <p className="pt-2">{t('copyright')}</p>
        </div>
      </PageContainer>
    </footer>
  );
}
