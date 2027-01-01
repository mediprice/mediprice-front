import type { MetadataRoute } from 'next';

import { env } from '@/env';

const PRIVATE_PATHS = ['/bff/', '/my', '/oauth', '/admin'];

const AI_SEARCH_BOTS = [
  'OAI-SearchBot',
  'ChatGPT-User',
  'Claude-SearchBot',
  'Claude-User',
  'PerplexityBot',
  'Perplexity-User',
];

const AI_TRAINING_BOTS = [
  'GPTBot',
  'ClaudeBot',
  'anthropic-ai',
  'Google-Extended',
  'Applebot-Extended',
  'CCBot',
  'Bytespider',
  'meta-externalagent',
  'Amazonbot',
  'cohere-ai',
  'Diffbot',
];

/** 검색 엔진과 출처를 밝히는 AI 검색은 받고, 학습용 수집은 막는다. 이름이 적힌 봇은 `*` 규칙을 읽지 않아 개인 화면 경로를 다시 적는다. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow: PRIVATE_PATHS },
      { userAgent: AI_SEARCH_BOTS, allow: '/', disallow: PRIVATE_PATHS },
      { userAgent: AI_TRAINING_BOTS, disallow: '/' },
    ],
    sitemap: `${env.NEXT_PUBLIC_SITE_URL}/sitemap.xml`,
  };
}
