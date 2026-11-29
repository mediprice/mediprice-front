import { z } from 'zod/mini';

const npayCodeSchema = z.string().check(z.regex(/^[A-Za-z0-9]{1,20}$/));

/** URL의 item 파라미터. 배열이거나 형식이 맞지 않으면 선택하지 않은 것으로 본다. */
export function parseItemParam(value: unknown): string | null {
  const result = npayCodeSchema.safeParse(value);
  return result.success ? result.data : null;
}

/** Next가 이미 풀어 준 값이어도 ykiho(base64 문자)에는 %가 없어 한 번 더 풀어도 같다. */
export function decodeYkiho(value: string) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

const ykihoSchema = z.string().check(z.regex(/^[A-Za-z0-9+/]{16,200}={0,2}$/));

/** 형식이 병원 키(base64 문자)가 아니면 백엔드에 묻지 않도록 null이다. */
export function parseYkiho(value: string): string | null {
  const result = ykihoSchema.safeParse(decodeYkiho(value));
  return result.success ? result.data : null;
}

type LatLng = { lat: number; lng: number };

/**
 * 네이버 지도 앱의 대중교통 길찾기(URL Scheme, nmap://route/public). 출발지를 모르면 비워서 앱이 현재 위치에서 시작한다.
 * 기기에서 이미 아는 위치만 출발지로 넘기며, 이 값은 우리 서버로 가지 않는다. appname은 웹이면 이 사이트 주소다.
 */
export function buildNaverRouteScheme(
  destination: LatLng & { name: string },
  appname: string,
  origin?: (LatLng & { name: string }) | null,
) {
  const params = new URLSearchParams({
    ...(origin && {
      slat: String(origin.lat),
      slng: String(origin.lng),
      sname: origin.name,
    }),
    dlat: String(destination.lat),
    dlng: String(destination.lng),
    dname: destination.name,
    appname,
  });
  return `nmap://route/public?${params.toString()}`;
}

/** 카카오맵 앱의 대중교통 길찾기. 출발지를 모르면 sp를 빼서 앱이 현재 위치에서 시작한다. */
export function buildKakaoRouteScheme(
  destination: LatLng,
  origin?: LatLng | null,
) {
  const start = origin ? `sp=${origin.lat},${origin.lng}&` : '';
  return `kakaomap://route?${start}ep=${destination.lat},${destination.lng}&by=PUBTRANS`;
}

/** 카카오맵 웹 길찾기(도착지 고정). 앱이 없을 때 쓴다. */
export function buildKakaoWebUrl(destination: LatLng & { name: string }) {
  return `https://map.kakao.com/link/to/${encodeURIComponent(destination.name)},${destination.lat},${destination.lng}`;
}

export function buildKakaoSearchUrl(query: string) {
  return `https://map.kakao.com/link/search/${encodeURIComponent(query)}`;
}

export function buildNaverMapUrl(query: string) {
  return `https://map.naver.com/p/search/${encodeURIComponent(query)}`;
}

/** 심평원 홈페이지 값은 scheme이 빠지거나 공백이 섞여 있어 http(s) URL로 고칠 수 있을 때만 링크로 쓴다. */
export function toHomepageUrl(value: string | null | undefined) {
  const trimmed = value?.trim();
  if (!trimmed) return null;
  const withScheme = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `http://${trimmed}`;
  try {
    const url = new URL(withScheme);
    if (!url.hostname.includes('.')) return null;
    return { href: url.href, label: url.hostname.replace(/^www\./, '') };
  } catch {
    return null;
  }
}

/** 전화번호에서 숫자와 +만 남겨 tel: 링크를 만든다. 숫자가 너무 적으면 링크를 만들지 않는다. */
export function toTelHref(phone: string | null | undefined) {
  const digits = phone?.replace(/[^\d+]/g, '') ?? '';
  return digits.replace(/\D/g, '').length >= 7 ? `tel:${digits}` : null;
}

const BACK_KEYS = new Set(['region', 'sggu', 'institution', 'sort', 'prices']);
const BACK_VALUE = /^[A-Za-z0-9_-]{1,40}$/;

/** 항목 가격 화면(S-06)이 넘긴 검색 조건. 허용한 키와 안전한 값만 있을 때만 쿼리 문자열로 돌려준다. */
export function parseBackParam(value: unknown): string | null {
  if (typeof value !== 'string' || value === '' || value.length > 200) {
    return null;
  }
  const params = new URLSearchParams(value);
  const safe = new URLSearchParams();
  for (const [key, entry] of params) {
    if (!BACK_KEYS.has(key) || !BACK_VALUE.test(entry) || safe.has(key)) {
      return null;
    }
    safe.set(key, entry);
  }
  return safe.size > 0 ? safe.toString() : null;
}

export type VariantSelection = { name: string; price: number | null };

const variantSchema = z.object({
  variant: z.string().check(z.trim(), z.minLength(1), z.maxLength(120)),
  price: z.catch(
    z.optional(
      z.pipe(z.string().check(z.regex(/^\d{1,10}$/)), z.transform(Number)),
    ),
    undefined,
  ),
});

/** 목록 행이 보여 준 세부 항목(이름과 가격). 같은 이름이 여러 가격으로 있을 수 있어 가격을 함께 받는다. */
export function parseVariantParam(
  variant: unknown,
  price: unknown,
): VariantSelection | null {
  const result = variantSchema.safeParse({ variant, price });
  if (!result.success) return null;
  return { name: result.data.variant, price: result.data.price ?? null };
}

/** 병원 화면이 목록 행과 같은 세부 항목을 먼저 고르도록 붙이는 쿼리. parseVariantParam과 짝이다. */
export function variantQuery(selection: { name: string; price: number }) {
  return { variant: selection.name, price: String(selection.price) };
}
