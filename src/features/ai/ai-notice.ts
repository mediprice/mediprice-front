import { LEGAL_FACTS } from '@/config/legal';
import { safeStorage } from '@/lib/safe-storage';

/** 안내 문구가 바뀌면 올리고, legal-facts.json의 AI 값은 noticeVersion이 따로 반영한다. */
const NOTICE_TEXT_VERSION = '2026-11-19';

/** ai는 첫 전송 전, voice는 첫 음성 입력 전에 확인받는다. */
export type AiNoticeKind = 'ai' | 'voice';

const STORAGE_KEYS: Record<AiNoticeKind, string> = {
  ai: 'mediprice:ai-notice',
  voice: 'mediprice:ai-voice-notice',
};

/** 안내에 보이는 업체·국가·학습 이용이 바뀌면 값이 달라져, 예전 값으로 확인한 사람에게 다시 묻는다. */
export function noticeVersion(
  facts: Pick<typeof LEGAL_FACTS, 'processors' | 'ai'> = LEGAL_FACTS,
) {
  return JSON.stringify([
    NOTICE_TEXT_VERSION,
    aiProviders(facts.processors),
    facts.ai.providerTrainingUse,
  ]);
}

type NoticeStorage = Pick<Storage, 'getItem' | 'setItem'>;

/** 저장소를 쓸 수 없는 브라우저(사생활 보호 모드 등)에서도 같은 화면에서 두 번 묻지 않게 메모리에 둔다. */
const acknowledgedInMemory = new Set<AiNoticeKind>();

export function hasAcknowledgedNotice(
  kind: AiNoticeKind,
  storage: NoticeStorage | null = safeStorage('local'),
) {
  if (acknowledgedInMemory.has(kind)) return true;
  try {
    return storage?.getItem(STORAGE_KEYS[kind]) === noticeVersion();
  } catch {
    /** 읽지 못하면 확인하지 않은 것으로 보고 안내를 다시 보여 준다. */
    return false;
  }
}

export function acknowledgeNotice(
  kind: AiNoticeKind,
  storage: NoticeStorage | null = safeStorage('local'),
) {
  acknowledgedInMemory.add(kind);
  try {
    storage?.setItem(STORAGE_KEYS[kind], noticeVersion());
  } catch {
    /** 저장하지 못해도 메모리 기록으로 이 화면에서는 다시 묻지 않는다. */
  }
}

/** 테스트에서 메모리 기록을 지운다. */
export function forgetNoticesInMemory() {
  acknowledgedInMemory.clear();
}

type Processor = (typeof LEGAL_FACTS.processors)[number];

export type AiProvider = Pick<Processor, 'company' | 'countries'>;

/** 같은 업체(아직 정하지 않은 null 포함)는 한 번만 쓰고, null이면 화면이 "운영자 확정 필요"로 보인다. */
export function aiProviders(processors = LEGAL_FACTS.processors): AiProvider[] {
  const providers: AiProvider[] = [];
  for (const processor of processors) {
    if (processor.task !== 'llmGateway' && processor.task !== 'llmModel') {
      continue;
    }
    const isDuplicate = providers.some(
      (provider) => provider.company === processor.company,
    );
    if (!isDuplicate) {
      providers.push({
        company: processor.company,
        countries: processor.countries,
      });
    }
  }
  return providers;
}
