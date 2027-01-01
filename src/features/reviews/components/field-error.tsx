import { useTranslations } from 'next-intl';

import { reviewFormErrorKey } from '@/features/reviews/schemas';

export function FieldError({
  id,
  message,
}: {
  id: string;
  message: string | undefined;
}) {
  const t = useTranslations('reviews.form.errors');
  if (!message) return null;
  return (
    <p id={id} className="text-body-sm text-danger">
      {t(reviewFormErrorKey(message))}
    </p>
  );
}
