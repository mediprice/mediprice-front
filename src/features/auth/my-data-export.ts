import { type ApiClient, apiClient } from '@/lib/api/client';
import { unwrap } from '@/lib/api/unwrap';
import { kstDate } from '@/lib/kst-date';

export function createMyDataApi(client: ApiClient = apiClient) {
  return {
    fetchExport: () => unwrap(client.GET('/api/users/me/export')),
  };
}

export const myDataApi = createMyDataApi();

/** 파일 이름의 날짜는 한국 날짜다. */
export function myDataFileName(now: Date) {
  return `mediprice-my-data-${kstDate(now).replaceAll('-', '')}.json`;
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
