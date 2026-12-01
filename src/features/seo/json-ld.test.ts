import { describe, expect, it } from 'vitest';

import {
  breadcrumbJsonLd,
  hospitalJsonLd,
  serializeJsonLd,
  siteJsonLd,
} from './json-ld';

const SITE = 'https://mediprice.app';

const HOSPITAL = {
  ykiho: 'a+b==',
  name: '프라임병원',
  className: '병원',
  sidoName: '부산',
  sgguName: '부산남구',
  emdongName: '대연동',
  postNo: '48400',
  address: '부산광역시 남구 대연동 1',
  phone: '051-000-0000',
  homepage: null,
  latitude: 35.1,
  longitude: 129.1,
  doctorCount: null,
  openedDate: null,
  operatingInfo: null,
};

describe('serializeJsonLd', () => {
  it('병원 이름 등에 든 </script>가 태그를 닫지 못하게 < 를 바꾼다', () => {
    const text = serializeJsonLd({ name: '</script><script>alert(1)' });
    expect(text).not.toContain('<');
    expect(JSON.parse(text)).toEqual({ name: '</script><script>alert(1)' });
  });
});

describe('hospitalJsonLd', () => {
  it('병원 정보를 주소·전화·좌표와 함께 담는다', () => {
    expect(hospitalJsonLd(HOSPITAL, `${SITE}/hospitals/a%2Bb%3D%3D`)).toEqual({
      '@type': 'Hospital',
      name: '프라임병원',
      url: `${SITE}/hospitals/a%2Bb%3D%3D`,
      telephone: '051-000-0000',
      address: {
        '@type': 'PostalAddress',
        streetAddress: '부산광역시 남구 대연동 1',
        addressRegion: '부산',
        addressLocality: '남구',
        postalCode: '48400',
        addressCountry: 'KR',
      },
      geo: { '@type': 'GeoCoordinates', latitude: 35.1, longitude: 129.1 },
    });
  });

  it.each([
    ['치과의원', 'Dentist'],
    ['치과병원', 'Dentist'],
    ['상급종합', 'Hospital'],
    ['종합병원', 'Hospital'],
    ['한방병원', 'Hospital'],
    ['의원', 'MedicalClinic'],
    ['한의원', 'MedicalClinic'],
    [null, 'MedicalClinic'],
  ])('종별 %s는 %s다', (className, type) => {
    expect(hospitalJsonLd({ ...HOSPITAL, className }, SITE)['@type']).toBe(
      type,
    );
  });

  it('없는 값은 빼고 좌표는 둘 다 있을 때만 넣는다', () => {
    const data = hospitalJsonLd(
      {
        ...HOSPITAL,
        phone: null,
        address: null,
        postNo: null,
        sidoName: null,
        sgguName: null,
        longitude: null,
      },
      SITE,
    );
    expect(data).toEqual({
      '@type': 'Hospital',
      name: '프라임병원',
      url: SITE,
    });
  });
});

describe('breadcrumbJsonLd', () => {
  it('순서대로 위치를 매긴다', () => {
    expect(
      breadcrumbJsonLd([
        { name: '홈', url: SITE },
        { name: '도수치료', url: `${SITE}/items/MX1220000` },
      ]),
    ).toEqual({
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: '홈', item: SITE },
        {
          '@type': 'ListItem',
          position: 2,
          name: '도수치료',
          item: `${SITE}/items/MX1220000`,
        },
      ],
    });
  });
});

describe('siteJsonLd', () => {
  it('검색 결과의 사이트 이름에 쓰일 WebSite와 Organization을 담는다', () => {
    expect(
      siteJsonLd({ url: SITE, name: 'Mediprice', description: '설명' }),
    ).toEqual([
      {
        '@type': 'WebSite',
        '@id': `${SITE}/#website`,
        url: SITE,
        name: 'Mediprice',
        description: '설명',
        inLanguage: 'ko-KR',
        publisher: { '@id': `${SITE}/#organization` },
      },
      {
        '@type': 'Organization',
        '@id': `${SITE}/#organization`,
        url: SITE,
        name: 'Mediprice',
        logo: `${SITE}/icon/512`,
      },
    ]);
  });
});
