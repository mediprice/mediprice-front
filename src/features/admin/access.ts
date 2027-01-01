import type { CurrentUser } from '@/features/auth/queries';

/** `/api/users/me`의 role은 백엔드 `Role` enum(USER, ADMIN)의 이름이 문자열로 온다. */
const ADMIN_ROLE = 'ADMIN';

export function isAdmin(user: CurrentUser | null) {
  return user?.role === ADMIN_ROLE;
}
