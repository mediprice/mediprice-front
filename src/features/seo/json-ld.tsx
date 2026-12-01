import { formatLocation } from '@/features/regions/format-location';
import type { components } from '@/lib/api/schema';

type Hospital = components['schemas']['HospitalDetailResponse'];
type Thing = Record<string, unknown>;

/** JSON 안의 `<`를 바꿔 병원 이름 같은 값이 script 태그를 닫지 못하게 한다. */
export function serializeJsonLd(data: unknown) {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

/** 검색엔진이 읽는 구조화 데이터. 화면에는 보이지 않는다. */
export function JsonLd({ graph }: { graph: Thing[] }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: serializeJsonLd({
          '@context': 'https://schema.org',
          '@graph': graph,
        }),
      }}
    />
  );
}

/** 심평원 종별 이름을 schema.org 의료기관 종류로 옮긴다. */
/* eslint-disable no-restricted-syntax -- 종별 이름은 화면 문구가 아니라 HIRA 데이터와 비교하는 값이다. */
function hospitalType(className: string | null) {
  if (className?.includes('치과')) return 'Dentist';
  if (className?.includes('병원') || className?.includes('종합'))
    return 'Hospital';
  return 'MedicalClinic';
}
/* eslint-enable no-restricted-syntax */

export function hospitalJsonLd(hospital: Hospital, url: string): Thing {
  const { sidoName, sgguName } = hospital;
  /** "부산남구"처럼 시도가 붙은 시군구에서 시도를 뺀다. */
  const locality = sgguName
    ? formatLocation(sidoName, sgguName)
        .slice(sidoName?.trim().length ?? 0)
        .trim()
    : null;
  const address = {
    streetAddress: hospital.address,
    addressRegion: sidoName,
    addressLocality: locality,
    postalCode: hospital.postNo,
  };
  const hasAddress = Object.values(address).some(Boolean);
  const { latitude, longitude } = hospital;
  return {
    '@type': hospitalType(hospital.className),
    name: hospital.name,
    url,
    ...(hospital.phone && { telephone: hospital.phone }),
    ...(hasAddress && {
      address: {
        '@type': 'PostalAddress',
        ...Object.fromEntries(
          Object.entries(address).filter(([, value]) => value),
        ),
        addressCountry: 'KR',
      },
    }),
    ...(latitude != null &&
      longitude != null && {
        geo: { '@type': 'GeoCoordinates', latitude, longitude },
      }),
  };
}

export function breadcrumbJsonLd(
  trail: readonly { name: string; url: string }[],
): Thing {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: trail.map(({ name, url }, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name,
      item: url,
    })),
  };
}

/** 검색 결과에 도메인 대신 서비스 이름이 뜨게 하는 사이트 정보. 홈에만 둔다. */
export function siteJsonLd({
  url,
  name,
  description,
}: {
  url: string;
  name: string;
  description: string;
}): Thing[] {
  return [
    {
      '@type': 'WebSite',
      '@id': `${url}/#website`,
      url,
      name,
      description,
      inLanguage: 'ko-KR',
      publisher: { '@id': `${url}/#organization` },
    },
    {
      '@type': 'Organization',
      '@id': `${url}/#organization`,
      url,
      name,
      logo: `${url}/icon/512`,
    },
  ];
}
