import {
  BRAND_SYMBOL_LARGE_RATIO,
  BrandSymbol,
} from '@/components/ui/brand-symbol';

/** ImageResponse(satori)는 CSS 변수를 읽지 못해 globals.css 토큰을 hex로 옮겨 둔다(토큰과 함께 바꾼다). */
export const BRAND_COLORS = {
  primary: '#2f6aff',
  primaryTint: '#edf2ff',
  onPrimary: '#ffffff',
  bg: '#ffffff',
  bgDark: '#121418',
  textPrimary: '#1b1d21',
  textSecondary: '#555b66',
} as const;

/** maskable은 안드로이드가 가운데 지름 80% 원만 남기므로 symbolRatio를 0.5로 줄여 쓴다. */
export function AppIcon({
  size,
  symbolRatio = 0.6,
}: {
  size: number;
  symbolRatio?: number;
}) {
  const width = size * symbolRatio;
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: size,
        height: size,
        background: BRAND_COLORS.bg,
      }}
    >
      <BrandSymbol
        variant="large"
        idPrefix="app-icon"
        width={width}
        height={width / BRAND_SYMBOL_LARGE_RATIO}
      />
    </div>
  );
}

export function TabIcon({ size }: { size: number }) {
  return (
    <div style={{ display: 'flex', width: size, height: size }}>
      <BrandSymbol
        variant="small"
        idPrefix="tab-icon"
        width={size}
        height={size}
      />
    </div>
  );
}

export function OgSymbol({ height }: { height: number }) {
  return (
    <BrandSymbol
      variant="large"
      idPrefix="og"
      width={height * BRAND_SYMBOL_LARGE_RATIO}
      height={height}
    />
  );
}
