import { describe, expect, it } from 'vitest';

import {
  buildKakaoRouteScheme,
  buildKakaoWebUrl,
  buildNaverMapUrl,
  buildNaverRouteScheme,
  decodeYkiho,
  parseBackParam,
  parseItemParam,
  parseVariantParam,
  parseYkiho,
  toHomepageUrl,
  toTelHref,
  variantQuery,
} from './detail-links';

describe('parseItemParam', () => {
  it('영숫자 비급여 코드만 받는다', () => {
    expect(parseItemParam('MX1220000')).toBe('MX1220000');
    expect(parseItemParam(['MX1220000'])).toBeNull();
    expect(parseItemParam('../admin')).toBeNull();
    expect(parseItemParam(undefined)).toBeNull();
  });
});

describe('decodeYkiho', () => {
  it('인코딩된 값은 풀고, 이미 풀린 값과 깨진 값은 그대로 둔다', () => {
    expect(decodeYkiho('a%2Bb%3D')).toBe('a+b=');
    expect(decodeYkiho('a+b=')).toBe('a+b=');
    expect(decodeYkiho('%E0%A4%A')).toBe('%E0%A4%A');
  });
});

describe('parseYkiho', () => {
  const ykiho =
    'JDQ4MTg4MSM1MSMkMSMkMCMkODkkMzgxMzUxIzExIyQxIyQzIyQ3OSQzNjEwMDIjNTEjJDEjJDIjJDgz';

  it('base64 문자로 된 병원 키는 풀어서 받는다', () => {
    expect(parseYkiho(ykiho)).toBe(ykiho);
    expect(parseYkiho('JDQ4MTg4MSM1MSMk%2Bab%2Fcd%3D%3D')).toBe(
      'JDQ4MTg4MSM1MSMk+ab/cd==',
    );
  });

  it.each([
    ['너무 짧은 값', 'AAAA'],
    ['너무 긴 값', 'A'.repeat(201)],
    ['base64가 아닌 문자', `${ykiho.slice(0, 40)}<svg>`],
    ['경로 조작', '..%2F..%2Factuator%2Fhealth'],
    ['깨진 인코딩', '%E0%A4%A'],
  ])('%s는 받지 않는다', (_name, value) => {
    expect(parseYkiho(value)).toBeNull();
  });
});

describe('buildNaverMapUrl', () => {
  it('주소를 경로에 인코딩해 네이버 지도 검색 주소를 만든다', () => {
    expect(buildNaverMapUrl('서울 중랑구 공릉로 76')).toBe(
      'https://map.naver.com/p/search/%EC%84%9C%EC%9A%B8%20%EC%A4%91%EB%9E%91%EA%B5%AC%20%EA%B3%B5%EB%A6%89%EB%A1%9C%2076',
    );
  });
});

describe('toHomepageUrl', () => {
  it('scheme이 없으면 http를 붙이고 www를 뺀 호스트를 라벨로 쓴다', () => {
    expect(toHomepageUrl(' www.example.co.kr ')).toEqual({
      href: 'http://www.example.co.kr/',
      label: 'example.co.kr',
    });
  });

  it('http(s)가 아니거나 호스트가 이상하면 링크를 만들지 않는다', () => {
    expect(toHomepageUrl('javascript:alert(1)')).toBeNull();
    expect(toHomepageUrl('없음')).toBeNull();
    expect(toHomepageUrl(null)).toBeNull();
  });
});

describe('toTelHref', () => {
  it('숫자만 남겨 tel: 링크를 만들고, 너무 짧으면 만들지 않는다', () => {
    expect(toTelHref('02-975-7500')).toBe('tel:029757500');
    expect(toTelHref('1800-3114')).toBe('tel:18003114');
    expect(toTelHref('-')).toBeNull();
  });
});

describe('parseBackParam', () => {
  it('허용한 검색 조건만 있으면 쿼리 문자열로 돌려준다', () => {
    expect(parseBackParam('region=110000&sggu=110023&sort=price')).toBe(
      'region=110000&sggu=110023&sort=price',
    );
  });

  it('모르는 키, 이상한 값, 중복 키, 빈 값이면 쓰지 않는다', () => {
    expect(parseBackParam('region=110000&next=/admin')).toBeNull();
    expect(parseBackParam('region=<script>')).toBeNull();
    expect(parseBackParam('sort=a&sort=b')).toBeNull();
    expect(parseBackParam('region=')).toBeNull();
    expect(parseBackParam('')).toBeNull();
    expect(parseBackParam(['region=1'])).toBeNull();
  });
});

describe('parseVariantParam', () => {
  it('세부 항목 이름과 가격을 받고, 가격이 없거나 이상하면 이름만 쓴다', () => {
    expect(parseVariantParam(' 도수치료F ', '500000')).toEqual({
      name: '도수치료F',
      price: 500_000,
    });
    expect(parseVariantParam('도수치료F', undefined)).toEqual({
      name: '도수치료F',
      price: null,
    });
    expect(parseVariantParam('도수치료F', '5만')).toEqual({
      name: '도수치료F',
      price: null,
    });
  });

  it('이름이 비었거나 너무 길거나 배열이면 고르지 않은 것으로 본다', () => {
    expect(parseVariantParam('', '1000')).toBeNull();
    expect(parseVariantParam('가'.repeat(121), '1000')).toBeNull();
    expect(parseVariantParam(['a', 'b'], '1000')).toBeNull();
  });

  it('variantQuery로 만든 값을 그대로 되읽는다', () => {
    const query = variantQuery({ name: '도수치료 [1일당]-N', price: 1000 });
    expect(parseVariantParam(query.variant, query.price)).toEqual({
      name: '도수치료 [1일당]-N',
      price: 1000,
    });
  });
});

describe('buildNaverRouteScheme', () => {
  it('도착지 좌표·이름과 앱 이름만 담고 출발지는 비운다', () => {
    const url = buildNaverRouteScheme(
      { lat: 37.59869, lng: 126.91484, name: '리드힐병원 & 의원' },
      'https://mediprice.example',
    );
    expect(url.startsWith('nmap://route/public?')).toBe(true);
    const params = new URLSearchParams(url.split('?')[1]);
    expect(Object.fromEntries(params)).toEqual({
      dlat: '37.59869',
      dlng: '126.91484',
      dname: '리드힐병원 & 의원',
      appname: 'https://mediprice.example',
    });
  });
});

describe('buildNaverRouteScheme 출발지', () => {
  it('내 위치를 알면 출발지 좌표와 이름을 더한다', () => {
    const url = buildNaverRouteScheme(
      { lat: 37.6, lng: 126.92, name: '응암정형외과의원' },
      'https://mediprice.app',
      { lat: 37.59, lng: 126.91, name: '내 위치' },
    );
    const params = new URLSearchParams(url.split('?')[1]);
    expect(params.get('slat')).toBe('37.59');
    expect(params.get('slng')).toBe('126.91');
    expect(params.get('sname')).toBe('내 위치');
  });
});

describe('buildKakaoRouteScheme', () => {
  it('출발지와 도착지를 넣어 대중교통 길찾기를 연다', () => {
    expect(
      buildKakaoRouteScheme(
        { lat: 37.6, lng: 126.92 },
        { lat: 37.59, lng: 126.91 },
      ),
    ).toBe('kakaomap://route?sp=37.59,126.91&ep=37.6,126.92&by=PUBTRANS');
  });

  it('출발지를 모르면 sp를 빼서 앱이 현재 위치에서 시작한다', () => {
    expect(buildKakaoRouteScheme({ lat: 37.6, lng: 126.92 })).toBe(
      'kakaomap://route?ep=37.6,126.92&by=PUBTRANS',
    );
  });
});

describe('buildKakaoWebUrl', () => {
  it('이름과 좌표로 카카오맵 웹 길찾기 링크를 만든다', () => {
    expect(
      buildKakaoWebUrl({ lat: 37.6, lng: 126.92, name: '응암 정형외과' }),
    ).toBe(
      'https://map.kakao.com/link/to/%EC%9D%91%EC%95%94%20%EC%A0%95%ED%98%95%EC%99%B8%EA%B3%BC,37.6,126.92',
    );
  });
});
