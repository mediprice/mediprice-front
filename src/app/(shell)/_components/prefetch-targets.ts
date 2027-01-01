export type PrefetchTarget = 'session' | 'favorites';

export function prefetchTargets(href: string): PrefetchTarget[] {
  if (!href.startsWith('/')) return [];
  const path = href.split(/[?#]/)[0] ?? '';
  if (path === '/favorites') return ['session', 'favorites'];
  if (path === '/my' || path.startsWith('/my/')) return ['session'];
  return [];
}
