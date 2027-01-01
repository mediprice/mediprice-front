import { loginStartHref } from './oauth';
import {
  readReturnPath,
  sanitizeReturnPath,
  saveReturnPath,
} from './return-path';

/** 아직 return_to를 모르는 백엔드를 위해 돌아올 경로를 sessionStorage에도 남긴다. */
export function startGoogleLogin(returnTo: string | null = null) {
  const path = returnTo ?? window.location.pathname + window.location.search;
  saveReturnPath(path);
  window.location.assign(
    loginStartHref(sanitizeReturnPath(path) ?? readReturnPath()),
  );
}
