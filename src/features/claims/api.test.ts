import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';

import { createApiClient } from '@/lib/api/client';
import { server } from '@/test/server';

import { createClaimApi } from './api';

const BASE = 'http://app.test/bff';
const api = createClaimApi(createApiClient({ baseUrl: BASE }));

describe('createClaimApi', () => {
  it('연결에 실패하면 NetworkError다', async () => {
    server.use(
      http.get(`${BASE}/api/claims/privacy-notice`, () => HttpResponse.error()),
    );

    await expect(api.fetchNotice()).rejects.toMatchObject({
      name: 'NetworkError',
    });
  });
});
