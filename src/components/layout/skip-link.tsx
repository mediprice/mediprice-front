import { useTranslations } from 'next-intl';

export function SkipLink() {
  const t = useTranslations('nav');
  return (
    <a
      href="#main"
      className="sr-only rounded-lg bg-primary px-4 py-3 text-label-bold text-on-primary focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-(--z-skip-link) focus:px-4 focus:py-3"
    >
      {t('skipToContent')}
    </a>
  );
}
