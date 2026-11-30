import { CLAIM_PRIVACY_NOTICE_VERSION } from '@/config/legal';
import { type ApiClient, apiClient } from '@/lib/api/client';
import type { components } from '@/lib/api/schema';
import { unwrap } from '@/lib/api/unwrap';

import type { ClaimForm } from './schemas';

export type ClaimNotice = components['schemas']['ClaimNoticeResponse'];
export type ClaimReceipt = components['schemas']['ReviewClaimResponse'];

export function createClaimApi(client: ApiClient = apiClient) {
  return {
    fetchNotice: () => unwrap(client.GET('/api/claims/privacy-notice')),
    /** 안내문 버전은 화면에 보여 준 문구의 버전(프론트 상수)을 보낸다. */
    submit: (reviewId: number, form: ClaimForm) =>
      unwrap(
        client.POST('/api/reviews/{reviewId}/claims', {
          params: { path: { reviewId } },
          body: {
            claimantName: form.claimantName,
            claimantEmail: form.claimantEmail,
            claimantRole: form.claimantRole,
            reason: form.reason,
            description: form.description,
            agreement: true,
            privacyNoticeVersion: CLAIM_PRIVACY_NOTICE_VERSION,
          },
        }),
      ),
    object: (reviewId: number, content: string) =>
      unwrap(
        client.POST('/api/reviews/{reviewId}/claims/objection', {
          params: { path: { reviewId } },
          body: { content },
        }),
      ),
  };
}

export const claimApi = createClaimApi();
