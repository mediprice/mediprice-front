import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { queueAsk, takeQueuedAsk } from './queued-ask';

let store: Record<string, string>;

beforeEach(() => {
  store = {};
  vi.stubGlobal('window', {
    sessionStorage: {
      getItem: (key: string) => store[key] ?? null,
      setItem: (key: string, value: string) => {
        store[key] = value;
      },
      removeItem: (key: string) => {
        delete store[key];
      },
    },
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('queueAsk / takeQueuedAsk', () => {
  it('넣은 질문을 한 번만 꺼낸다', () => {
    queueAsk('어깨가 아파요', 'send');
    expect(takeQueuedAsk()).toEqual({ text: '어깨가 아파요', mode: 'send' });
    expect(takeQueuedAsk()).toBeNull();
  });

  it('앞뒤 공백은 지우고, 빈 글은 넣지 않는다', () => {
    queueAsk('  허리  ', 'draft');
    expect(takeQueuedAsk()).toEqual({ text: '허리', mode: 'draft' });
    queueAsk('   ', 'send');
    expect(takeQueuedAsk()).toBeNull();
  });

  it('저장값이 깨졌으면 null이고 지운다', () => {
    store['mediprice:ai-queued-ask'] = '{"text":1}';
    expect(takeQueuedAsk()).toBeNull();
    expect(store['mediprice:ai-queued-ask']).toBeUndefined();
  });

  it('저장소를 쓸 수 없으면 조용히 넘어간다', () => {
    vi.stubGlobal('window', {
      sessionStorage: {
        getItem: () => {
          throw new Error('blocked');
        },
        setItem: () => {
          throw new Error('blocked');
        },
        removeItem: () => {},
      },
    });
    expect(() => queueAsk('x', 'send')).not.toThrow();
    expect(takeQueuedAsk()).toBeNull();
  });
});
