import { ImageResponse } from 'next/og';

import {
  BRAND_SYMBOL_LARGE_RATIO,
  BrandSymbol,
} from '@/components/ui/brand-symbol';

import { BRAND_COLORS } from '../../_components/brand-tile';
import { SPLASH_SCREENS } from '../../_components/splash-screens';

export const dynamic = 'force-static';
export const dynamicParams = false;

export function generateStaticParams() {
  return SPLASH_SCREENS.map(({ id }) => ({ id }));
}

/** globals.css의 어두운 바탕색과 같은 값이다. */
const DARK_BG = '#121418';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const screen = SPLASH_SCREENS.find((item) => item.id === id);
  if (!screen) return new Response(null, { status: 404 });
  const symbolWidth = screen.width * 0.28;
  return new ImageResponse(
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%',
        height: '100%',
        background: screen.scheme === 'dark' ? DARK_BG : BRAND_COLORS.bg,
      }}
    >
      <BrandSymbol
        variant="large"
        idPrefix="splash"
        width={symbolWidth}
        height={symbolWidth / BRAND_SYMBOL_LARGE_RATIO}
      />
    </div>,
    { width: screen.width, height: screen.height },
  );
}
