import { describe, expect, it, vi } from 'vitest';

import { shareLink, shareUrl } from './share-link';

const link = { title: '도수치료 병원별 가격', url: 'https://mediprice.app/x' };

describe('shareLink', () => {
  it('기본 공유 창이 있으면 그것으로 공유하고 복사하지 않는다', async () => {
    const share = vi.fn().mockResolvedValue(undefined);
    const writeText = vi.fn();

    await expect(
      shareLink(link, { share, clipboard: { writeText } }),
    ).resolves.toBe('shared');
    expect(share).toHaveBeenCalledWith(link);
    expect(writeText).not.toHaveBeenCalled();
  });

  it('사용자가 공유 창을 닫으면 복사하지 않는다', async () => {
    const share = vi
      .fn()
      .mockRejectedValue(new DOMException('closed', 'AbortError'));
    const writeText = vi.fn();

    await expect(
      shareLink(link, { share, clipboard: { writeText } }),
    ).resolves.toBe('cancelled');
    expect(writeText).not.toHaveBeenCalled();
  });

  it('공유 창이 없거나 실패하면 링크를 복사한다', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);

    await expect(shareLink(link, { clipboard: { writeText } })).resolves.toBe(
      'copied',
    );
    await expect(
      shareLink(link, {
        share: vi
          .fn()
          .mockRejectedValue(new DOMException('x', 'NotAllowedError')),
        clipboard: { writeText },
      }),
    ).resolves.toBe('copied');
    expect(writeText).toHaveBeenCalledWith(link.url);
  });

  it('복사도 안 되면 failed다', async () => {
    await expect(
      shareLink(link, {
        clipboard: { writeText: vi.fn().mockRejectedValue(new Error('x')) },
      }),
    ).resolves.toBe('failed');
  });
});

describe('shareUrl', () => {
  it('받는 사람에게 의미 없는 파라미터만 뺀다', () => {
    expect(
      shareUrl('https://mediprice.app/compare?ids=a,b&dropped=c', ['dropped']),
    ).toBe('https://mediprice.app/compare?ids=a%2Cb');
    expect(shareUrl('https://mediprice.app/items/A?region=seoul')).toBe(
      'https://mediprice.app/items/A?region=seoul',
    );
  });
});
