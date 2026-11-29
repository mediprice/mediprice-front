export type PrefetchTarget = 'session' | 'favorites';

/** 링크 주소(같은 사이트의 경로)로 들어가기 전에 미리 읽을 데이터. 바깥 주소는 미리 읽지 않는다. */
export function prefetchTargets(href: string): PrefetchTarget[] {
  if (!href.startsWith('/')) return [];
  const path = href.split(/[?#]/)[0] ?? '';
  if (path === '/favorites') return ['session', 'favorites'];
  if (path === '/my' || path.startsWith('/my/')) return ['session'];
  return [];
}
