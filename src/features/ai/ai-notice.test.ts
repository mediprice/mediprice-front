import { afterEach, describe, expect, it } from 'vitest';

import { LEGAL_FACTS } from '@/config/legal';

import {
  acknowledgeNotice,
  aiProviders,
  forgetNoticesInMemory,
  hasAcknowledgedNotice,
  noticeVersion,
} from './ai-notice';

function memoryStorage(initial: Record<string, string> = {}) {
  const values = new Map(Object.entries(initial));
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => void values.set(key, value),
    values,
  };
}

const UNDECIDED = {
  ai: { ...LEGAL_FACTS.ai, providerTrainingUse: null },
  processors: LEGAL_FACTS.processors.map((processor) => ({
    ...processor,
    company: null,
    countries: null,
  })),
};

/** 확정된 값의 예이고 실제 업체가 아니다. */
function decided(
  task: (typeof LEGAL_FACTS.processors)[number]['task'],
): typeof UNDECIDED.processors {
  return UNDECIDED.processors.map((processor) =>
    processor.task === task
      ? { ...processor, company: 'Example', countries: ['US'] }
      : processor,
  ) as typeof UNDECIDED.processors;
}

afterEach(() => forgetNoticesInMemory());

describe('AI 안내 확인 기록', () => {
  it('처음에는 확인하지 않은 상태이고, 확인하면 버전을 남긴다', () => {
    const storage = memoryStorage();

    expect(hasAcknowledgedNotice('ai', storage)).toBe(false);
    acknowledgeNotice('ai', storage);

    expect(storage.values.get('mediprice:ai-notice')).toBe(noticeVersion());
    forgetNoticesInMemory();
    expect(hasAcknowledgedNotice('ai', storage)).toBe(true);
  });

  it('버전이 바뀌면 다시 확인받는다', () => {
    const storage = memoryStorage({ 'mediprice:ai-notice': '2020-01-01' });

    expect(hasAcknowledgedNotice('ai', storage)).toBe(false);
  });

  it.each([
    ['ai', 'mediprice:ai-notice'],
    ['voice', 'mediprice:ai-voice-notice'],
  ] as const)(
    '%s: 다른 업체 값으로 확인했으면 다시 확인받는다',
    (kind, key) => {
      const previous = noticeVersion({
        ...LEGAL_FACTS,
        processors: decided('llmGateway'),
      });

      expect(
        hasAcknowledgedNotice(kind, memoryStorage({ [key]: previous })),
      ).toBe(false);
      expect(
        hasAcknowledgedNotice(kind, memoryStorage({ [key]: noticeVersion() })),
      ).toBe(true);
    },
  );

  it('글 안내와 음성 안내는 따로 기록한다', () => {
    const storage = memoryStorage();
    acknowledgeNotice('ai', storage);
    forgetNoticesInMemory();

    expect(hasAcknowledgedNotice('voice', storage)).toBe(false);
  });

  it('저장소가 막혀 있어도 같은 화면에서는 다시 묻지 않는다', () => {
    const broken = {
      getItem: () => {
        throw new Error('blocked');
      },
      setItem: () => {
        throw new Error('blocked');
      },
    };

    expect(hasAcknowledgedNotice('ai', broken)).toBe(false);
    acknowledgeNotice('ai', broken);
    expect(hasAcknowledgedNotice('ai', broken)).toBe(true);
  });
});

describe('noticeVersion', () => {
  const undecided = noticeVersion(UNDECIDED);

  it.each([
    ['중계 업체', { ...UNDECIDED, processors: decided('llmGateway') }],
    ['모델 업체', { ...UNDECIDED, processors: decided('llmModel') }],
    [
      '학습 이용',
      { ...UNDECIDED, ai: { ...UNDECIDED.ai, providerTrainingUse: false } },
    ],
  ])('%s가 정해지면 달라진다', (_name, facts) => {
    expect(noticeVersion(facts)).not.toBe(undecided);
  });

  it('안내에 보이지 않는 업체가 정해져도 그대로다', () => {
    expect(
      noticeVersion({ ...UNDECIDED, processors: decided('database') }),
    ).toBe(undecided);
  });
});

describe('aiProviders', () => {
  const processor = (
    task: 'database' | 'llmGateway' | 'llmModel',
    company: string | null,
    countries: ('US' | 'KR')[] | null = null,
  ) => ({ task, company, contact: null, countries, retention: null });

  it('LLM 중계·모델 업체만 고르고 같은 업체는 한 번만 쓴다', () => {
    expect(
      aiProviders([
        processor('database', 'DB Co'),
        processor('llmGateway', 'Gate', ['US']),
        processor('llmModel', 'Gate', ['US']),
      ]),
    ).toEqual([{ company: 'Gate', countries: ['US'] }]);
  });

  it('업체를 아직 정하지 않았으면 null 하나로 남겨 확정 필요로 보이게 한다', () => {
    expect(
      aiProviders([processor('llmGateway', null), processor('llmModel', null)]),
    ).toEqual([{ company: null, countries: null }]);
  });
});
