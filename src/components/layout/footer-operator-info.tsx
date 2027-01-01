import { useTranslations } from 'next-intl';

import { LEGAL_FACTS } from '@/config/legal';

/** 정하지 않은 값(null)은 줄째 숨긴다(법적 문서에서는 "운영자 확정 필요"로 보인다). */
export function FooterOperatorInfo() {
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
