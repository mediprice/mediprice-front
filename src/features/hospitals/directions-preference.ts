import { readItem, removeItem, writeItem } from '@/lib/safe-storage';

import { DIRECTIONS_APPS, type DirectionsApp } from './directions';

const STORAGE_KEY = 'mediprice:directions-app';

/** 기기에만 저장하고 서버로 보내지 않는다. */
export function readDirectionsApp(): DirectionsApp | null {
  const value = readItem('local', STORAGE_KEY);
  return DIRECTIONS_APPS.find((app) => app === value) ?? null;
}

export function saveDirectionsApp(app: DirectionsApp | null) {
  if (app) writeItem('local', STORAGE_KEY, app);
  else removeItem('local', STORAGE_KEY);
}
