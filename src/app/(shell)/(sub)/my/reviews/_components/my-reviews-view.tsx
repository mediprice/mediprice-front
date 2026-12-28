import { useTranslations } from 'next-intl';

import { LoginRequired } from '@/features/auth/components/login-required';
import {
  MySubPageBody,
  MySubPageHeader,
} from '@/features/auth/components/my-sub-page-header';

import { MyReviewList } from './my-review-list';

export function MyReviewsView() {
  const t = useTranslations('reviews.my');
  return (
    <>
      <MySubPageHeader title={t('title')} description={t('description')} />
      <MySubPageBody>
        <LoginRequired reason="myReviews">
          <MyReviewList />
        </LoginRequired>
      </MySubPageBody>
    </>
  );
}
