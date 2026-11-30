import { describe, expect, it } from 'vitest';

import { messages } from '@/i18n/messages/ko';

import { aiProfileSent, LEGAL_DOCUMENT_VERSIONS, LEGAL_FACTS } from './legal';

describe('의료 프로필 동의 버전', () => {
  it('AI 불러오기 고지를 더한 2026-11-29 버전이다(백엔드 CONSENT_MEDICAL_PROFILE_VERSION과 같아야 한다)', () => {
    expect(LEGAL_DOCUMENT_VERSIONS.MEDICAL_PROFILE).toBe('2026-11-29');
  });
});

describe('aiProfileSent', () => {
  it('사실 값을 문구 선택 값으로 바꾼다', () => {
    expect(aiProfileSent('onLoad')).toBe('onLoad');
    expect(aiProfileSent(true)).toBe('yes');
    expect(aiProfileSent(false)).toBe('no');
    expect(aiProfileSent(null)).toBeNull();
  });

  it('지금 사실 값은 불러오기를 누른 대화에만 보낸다(onLoad)', () => {
    expect(aiProfileSent(LEGAL_FACTS.ai.medicalProfileSentToProvider)).toBe(
      'onLoad',
    );
  });
});

describe('Cloudflare 웹 분석 고지', () => {
  it('처리 위탁·국외 이전 업체로 Cloudflare, Inc.를 둔다', () => {
    expect(
      LEGAL_FACTS.processors.find(({ task }) => task === 'webAnalytics'),
    ).toMatchObject({ company: 'Cloudflare, Inc.' });
  });

  it('쿠키 항목이 외부 분석 도구를 쓰지 않는다고 말하지 않는다', () => {
    expect(messages.legal.privacy.cookies.body).not.toContain('분석');
    expect(messages.legal.privacy.cookies.analytics).toContain(
      'Cloudflare 웹 분석',
    );
  });
});
