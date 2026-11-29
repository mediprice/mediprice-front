import { DIRECTIONS_APPS, type DirectionsApp } from './directions';

const STORAGE_KEY = 'mediprice:directions-app';

/** 길찾기에 바로 열 앱. 기기에만 저장하고 서버로 보내지 않는다. */
export function readDirectionsApp(): DirectionsApp | null {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return DIRECTIONS_APPS.find((app) => app === value) ?? null;
  } catch {
    return null;
  }
}

export function saveDirectionsApp(app: DirectionsApp | null) {
  try {
    if (app) localStorage.setItem(STORAGE_KEY, app);
    else localStorage.removeItem(STORAGE_KEY);
  } catch {}
}
