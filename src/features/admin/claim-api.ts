import { type ApiClient, apiClient } from '@/lib/api/client';
import type { components } from '@/lib/api/schema';
import { unwrap } from '@/lib/api/unwrap';

type Schemas = components['schemas'];
export type AdminClaim = Schemas['AdminClaimResponse'];
export type ClaimStatus = AdminClaim['status'];
export type ClaimAction = Schemas['ResolveClaimRequest']['action'];
export type ClaimNotification = Schemas['ClaimNotificationRequest'];
export type ClaimResolution = Schemas['ResolveClaimRequest'];

export const CLAIM_ACTIONS = [
  'RESTORE',
  'KEEP_HIDDEN',
  'DELETE_REVIEW',
] as const satisfies readonly ClaimAction[];
export const CLAIM_NOTE_MAX = 1000;

export function createAdminClaimApi(client: ApiClient = apiClient) {
  const path = (claimId: number) => ({ params: { path: { claimId } } });
  return {
    /** page는 백엔드처럼 0부터 센다. 먼저 들어온 신고부터 온다. */
    list: ({
      status,
      page,
      size,
    }: {
      status: ClaimStatus;
      page: number;
      size: number;
    }) =>
      unwrap(
        client.GET('/api/admin/claims', {
          params: {
            query: { condition: { status }, pageQuery: { page, size } },
          },
        }),
      ),
    detail: (claimId: number) =>
      unwrap(client.GET('/api/admin/claims/{claimId}', path(claimId))),
    resolve: (claimId: number, body: ClaimResolution) =>
      unwrap(
        client.PATCH('/api/admin/claims/{claimId}', {
          ...path(claimId),
          body,
        }),
      ),
    /** true로 보낸 쪽만 지금 시각으로 한 번 기록된다. 지울 수 없다. */
    markNotified: (claimId: number, body: ClaimNotification) =>
      unwrap(
        client.PATCH('/api/admin/claims/{claimId}/notifications', {
          ...path(claimId),
          body,
        }),
      ),
  };
}

export const adminClaimApi = createAdminClaimApi();
