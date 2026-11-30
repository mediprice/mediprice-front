import { type ApiClient, apiClient } from '@/lib/api/client';
import { unwrap } from '@/lib/api/unwrap';

export function createLocationUsageApi(client: ApiClient = apiClient) {
  return {
    /** 주변 병원 검색에 현재 위치를 쓴 사실만 남긴다(좌표는 보내지 않는다). 동의가 없으면 403이다. */
    record: () =>
      unwrap(
        client.POST('/api/users/me/location-usages', {
          body: { purpose: 'NEARBY_HOSPITALS' },
        }),
      ),
  };
}

export const locationUsageApi = createLocationUsageApi();
