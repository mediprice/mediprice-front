import { getTranslations } from 'next-intl/server';

import { BRAND_COLORS } from '../_components/brand-tile';

export const dynamic = 'force-static';

/** 연결이 끊겼을 때 서비스 워커가 보여 주는 화면. 다른 파일 없이 혼자 그려져야 해서 스타일을 안에 넣는다. */
export async function GET() {
  const t = await getTranslations({
    locale: 'ko',
    namespace: 'errors.offline',
  });
  const html = `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex">
<title>${t('title')}</title>
<style>
:root{color-scheme:light dark}
body{margin:0;min-height:100dvh;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:20px;box-sizing:border-box;text-align:center;font-family:system-ui,-apple-system,sans-serif;background:${BRAND_COLORS.bg};color:${BRAND_COLORS.textPrimary}}
h1{margin:0;font-size:20px}
p{margin:0;font-size:15px;line-height:1.6;color:${BRAND_COLORS.textSecondary}}
button{margin-top:12px;min-height:48px;padding:0 24px;border:0;border-radius:999px;font:inherit;font-weight:600;background:${BRAND_COLORS.primary};color:${BRAND_COLORS.onPrimary}}
@media (prefers-color-scheme: dark){body{background:#121418;color:#f2f3f5}p{color:#a9afba}}
</style>
</head>
<body>
<h1>${t('title')}</h1>
<p>${t('description')}</p>
<button type="button" onclick="location.reload()">${t('retry')}</button>
</body>
</html>`;
  return new Response(html, {
    headers: { 'Content-Type': 'text/html; charset=utf-8' },
  });
}
