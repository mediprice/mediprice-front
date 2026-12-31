import { describe, expect, it } from 'vitest';

import { approxPositionOf } from './approx-location';

describe('approxPositionOf', () => {
  it('Vercel이 붙인 좌표를 약 1km 격자로 돌려준다', () => {
    const headers = new Headers({
      'x-vercel-ip-latitude': '37.26357',
      'x-vercel-ip-longitude': '127.02861',
    });
    expect(approxPositionOf(headers)).toEqual({ lat: 37.26, lng: 127.03 });
  });

  it('Cloudflare를 거쳤으면 Cloudflare 값만 쓴다', () => {
    const viaCloudflare = {
      'cf-ray': 'abc-ICN',
      'x-vercel-ip-latitude': '37.5665',
      'x-vercel-ip-longitude': '126.978',
    };
    expect(approxPositionOf(new Headers(viaCloudflare))).toBeNull();
    expect(
      approxPositionOf(
        new Headers({
          ...viaCloudflare,
          'cf-iplatitude': '35.1796',
          'cf-iplongitude': '129.0756',
        }),
      ),
    ).toEqual({ lat: 35.18, lng: 129.08 });
  });

  it('값이 없거나 숫자가 아니거나 국내 밖이면 null이다', () => {
    expect(approxPositionOf(new Headers())).toBeNull();
    expect(
      approxPositionOf(
        new Headers({
          'x-vercel-ip-latitude': 'x',
          'x-vercel-ip-longitude': '127',
        }),
      ),
    ).toBeNull();
    expect(
      approxPositionOf(
        new Headers({
          'x-vercel-ip-latitude': '35.6762',
          'x-vercel-ip-longitude': '139.6503',
        }),
      ),
    ).toBeNull();
  });
});
