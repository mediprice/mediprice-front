import type { NextRequest } from 'next/server';

import { approxPositionOf } from '@/features/map/approx-location';
import { jsonNoStore } from '@/server/bff/responses';

/** 접속 주소로 어림한 위치. 저장하지 않으며, 알 수 없으면 position이 null이다. */
export function GET(request: NextRequest) {
  return jsonNoStore({ position: approxPositionOf(request.headers) });
}
