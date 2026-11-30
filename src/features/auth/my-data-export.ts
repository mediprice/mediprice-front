import { type ApiClient, apiClient } from '@/lib/api/client';
import { unwrap } from '@/lib/api/unwrap';

const KST_OFFSET_MS = 9 * 60 * 60 * 1000;

export function createMyDataApi(client: ApiClient = apiClient) {
  return {
    fetchExport: () => unwrap(client.GET('/api/users/me/export')),
  };
}

export const myDataApi = createMyDataApi();

/** 파일 이름의 날짜는 한국 날짜다(서머타임이 없어 +9시간이면 된다). */
export function myDataFileName(now: Date) {
  const day = new Date(now.getTime() + KST_OFFSET_MS)
    .toISOString()
    .slice(0, 10)
    .replaceAll('-', '');
  return `mediprice-my-data-${day}.json`;
}

/** 받은 JSON을 파일로 저장하게 한다. 브라우저 전용이다. */
export function saveJsonFile(data: unknown, fileName: string) {
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
