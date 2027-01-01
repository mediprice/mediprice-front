/** 쿠키 Path와 API 클라이언트가 같은 값을 쓰는 BFF 기준 경로. */
export const BFF_BASE = '/bff';

/** 대략의 위치 같은 값을 계정과 묶지 않도록, 이 헤더가 붙은 BFF 요청은 쿠키가 있어도 Authorization 없이 전달된다. */
export const ANONYMOUS_REQUEST_HEADER = 'x-mediprice-anonymous';
