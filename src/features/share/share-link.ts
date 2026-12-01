type ShareNavigator = {
  share?: (data: { title: string; url: string }) => Promise<void>;
  clipboard: { writeText: (text: string) => Promise<void> };
};

export type ShareResult = 'shared' | 'copied' | 'cancelled' | 'failed';

/** 휴대폰은 기본 공유 창으로, 없거나 실패하면 링크를 복사한다. 사용자가 공유 창을 닫으면 아무것도 하지 않는다. */
export async function shareLink(
  link: { title: string; url: string },
  nav: ShareNavigator = navigator,
): Promise<ShareResult> {
  if (typeof nav.share === 'function') {
    try {
      await nav.share(link);
      return 'shared';
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError')
        return 'cancelled';
    }
  }
  try {
    await nav.clipboard.writeText(link.url);
    return 'copied';
  } catch {
    return 'failed';
  }
}

/** 받은 사람에게 의미 없는 파라미터(예: 비교에서 뺀 병원 안내)를 지운 주소. */
export function shareUrl(href: string, dropParams: readonly string[] = []) {
  if (dropParams.length === 0) return href;
  const url = new URL(href);
  for (const name of dropParams) url.searchParams.delete(name);
  return url.toString();
}
