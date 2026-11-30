import { type ApiClient, apiClient } from '@/lib/api/client';
import { ApiError } from '@/lib/api/errors';
import type { components } from '@/lib/api/schema';
import { unwrap } from '@/lib/api/unwrap';

export type MedicalProfile = components['schemas']['MedicalProfileResponse'];
/** PUT 본문. consentVersion은 사용자가 체크한 건강 정보 동의 문서의 버전이다(백엔드 필수). */
export type MedicalProfileRequest =
  components['schemas']['MedicalProfileRequest'];

function createMedicalProfileApi(client: ApiClient = apiClient) {
  return {
    /** 저장한 적이 없으면(MEDICAL_PROFILE_NOT_FOUND) 에러가 아니라 null이다(docs 7.4). */
    fetch: async (): Promise<MedicalProfile | null> => {
      try {
        return await unwrap(client.GET('/api/users/me/medical-profile'));
      } catch (error) {
        if (
          error instanceof ApiError &&
          error.code === 'MEDICAL_PROFILE_NOT_FOUND'
        ) {
          return null;
        }
        throw error;
      }
    },
    save: (body: MedicalProfileRequest) =>
      unwrap(client.PUT('/api/users/me/medical-profile', { body })),
    /** 건강 정보 동의를 철회하면 백엔드가 프로필도 함께 지운다. */
    withdrawConsent: () =>
      unwrap(
        client.DELETE('/api/users/me/consents/{type}', {
          params: { path: { type: 'MEDICAL_PROFILE' } },
        }),
      ),
  };
}

export const medicalProfileApi = createMedicalProfileApi();
