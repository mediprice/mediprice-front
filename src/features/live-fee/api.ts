import { type ApiClient, apiClient } from '@/lib/api/client';
import type { components } from '@/lib/api/schema';
import { unwrap } from '@/lib/api/unwrap';

export type LiveFeeResponse = components['schemas']['AiLiveFeeResponse'];
export type LiveFeeItem = components['schemas']['AiLiveFeeItem'];

export function createLiveFeeApi(client: ApiClient = apiClient) {
  return {
    fetchLiveFee: (ykiho: string, npayCode: string) =>
      unwrap(
        client.GET('/api/ai/live-fee', {
          params: { query: { condition: { ykiho, npayCode } } },
        }),
      ),
  };
}

export const liveFeeApi = createLiveFeeApi();
