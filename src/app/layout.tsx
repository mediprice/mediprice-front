import 'pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css';
import './globals.css';

import type { Metadata, Viewport } from 'next';
import { NextIntlClientProvider } from 'next-intl';
import { getLocale, getMessages, getTranslations } from 'next-intl/server';
import type { ReactNode } from 'react';

import { env } from '@/env';
import { CLIENT_NAMESPACES, pickMessages } from '@/i18n/message-scope';

import { BRAND_COLORS } from './_components/brand-tile';
import { SPLASH_SCREENS } from './_components/splash-screens';
import { Providers } from './providers';

/** og:title·og:description은 비워 두어 공유 미리보기가 화면마다의 title·description을 쓰게 한다. og:image는 opengraph-image.tsx가 채운다. */
export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('metadata');
  return {
    metadataBase: new URL(env.NEXT_PUBLIC_SITE_URL),
    applicationName: t('title'),
    /** iOS 홈 화면에 추가할 때 긴 화면 제목 대신 서비스 이름을 쓴다. */
    /** Next는 mobile-web-app-capable만 넣는데, 예전 iOS는 이 이름이 있어야 시작 이미지를 쓴다. */
    other: { 'apple-mobile-web-app-capable': 'yes' },
    appleWebApp: {
      capable: true,
      title: t('title'),
      startupImage: SPLASH_SCREENS.map(({ id, media }) => ({
        url: `/splash/${id}`,
        media,
      })),
    },
    title: { default: t('title'), template: t('titleTemplate') },
    description: t('description'),
    openGraph: { type: 'website', siteName: t('title'), locale: 'ko_KR' },
    twitter: { card: 'summary_large_image' },
    /** iOS가 가격·사업자번호 같은 숫자를 전화번호 링크로 바꾸지 않게 한다. 전화는 직접 만든 tel: 링크로만 건다. */
    formatDetection: {
      telephone: false,
      date: false,
      address: false,
      email: false,
    },
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: BRAND_COLORS.bg },
    { media: '(prefers-color-scheme: dark)', color: '#121418' },
  ],
  colorScheme: 'light dark',
  viewportFit: 'cover',
  interactiveWidget: 'resizes-content',
};

const THEME_SCRIPT = `(function(){var q=matchMedia('(prefers-color-scheme: dark)');function a(){var t;try{t=localStorage.getItem('mediprice:theme')}catch(e){}document.documentElement.dataset.theme=t==='light'||t==='dark'?t:q.matches?'dark':'light'}a();q.addEventListener('change',a)})()`;

export default async function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  const [locale, messages] = await Promise.all([getLocale(), getMessages()]);
  return (
    <html lang={locale} suppressHydrationWarning>
      <body>
        {/** 첫 그림 전에 화면 모드를 정한다: 푸터에서 고른 값이 있으면 그 값, 없으면 기기 설정을 따른다. */}
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        <NextIntlClientProvider
          messages={pickMessages(messages, CLIENT_NAMESPACES)}
        >
          <Providers>{children}</Providers>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
