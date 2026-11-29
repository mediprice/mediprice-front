import { describe, expect, it } from 'vitest';

import { buildDirections } from './directions';

const base = {
  name: '응암정형외과의원',
  query: '서울 은평구 응암로 1',
  appname: 'https://mediprice.app',
};

describe('buildDirections', () => {
  it('네이버: 좌표가 있으면 앱 스킴과 웹 검색 링크를 함께 준다', () => {
    const result = buildDirections({
      ...base,
      app: 'naver',
      position: { lat: 37.6, lng: 126.92 },
      origin: { lat: 37.59, lng: 126.91, name: '내 위치' },
    });
    expect(result.scheme).toMatch(/^nmap:\/\/route\/public\?/);
    expect(result.scheme).toContain('slat=37.59');
    expect(result.web).toBe(
      'https://map.naver.com/p/search/' + encodeURIComponent(base.query),
    );
  });

  it('카카오: 좌표가 있으면 대중교통 스킴과 웹 길찾기 링크를 준다', () => {
    const result = buildDirections({
      ...base,
      app: 'kakao',
      position: { lat: 37.6, lng: 126.92 },
      origin: null,
    });
    expect(result.scheme).toBe('kakaomap://route?ep=37.6,126.92&by=PUBTRANS');
    expect(result.web).toMatch(/^https:\/\/map\.kakao\.com\/link\/to\//);
  });

  it('병원 좌표가 없으면 앱 스킴을 만들지 않고 웹 검색으로 연다', () => {
    const naver = buildDirections({
      ...base,
      app: 'naver',
      position: null,
      origin: { lat: 37.59, lng: 126.91, name: '내 위치' },
    });
    expect(naver.scheme).toBeNull();
    expect(naver.web).toBe(
      'https://map.naver.com/p/search/' + encodeURIComponent(base.query),
    );
    const kakao = buildDirections({
      ...base,
      app: 'kakao',
      position: null,
      origin: null,
    });
    expect(kakao.scheme).toBeNull();
    expect(kakao.web).toBe(
      'https://map.kakao.com/link/search/' + encodeURIComponent(base.query),
    );
  });
});
