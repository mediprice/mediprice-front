import { type ApiClient, apiClient } from '@/lib/api/client';
import type { components } from '@/lib/api/schema';
import { unwrap } from '@/lib/api/unwrap';

type Schemas = components['schemas'];
export type ConsentStatus = Schemas['ConsentStatusResponse'];
export type ConsentDecision = Schemas['ConsentDecision'];
export type ConsentType = ConsentDecision['type'];

export function createConsentApi(client: ApiClient = apiClient) {
  return {
    fetchStatus: () => unwrap(client.GET('/api/users/me/consents')),
    save: (consents: ConsentDecision[]) =>
      unwrap(client.POST('/api/users/me/consents', { body: { consents } })),
    /** 선택 동의만 철회할 수 있다(필수 동의는 400). */
    withdraw: (type: ConsentType) =>
      unwrap(
        client.DELETE('/api/users/me/consents/{type}', {
          params: { path: { type } },
        }),
      ),
  };
}

export const consentApi = createConsentApi();
