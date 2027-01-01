/** [CSS 폭, 높이, 배율]. iOS는 기기 크기가 정확히 맞는 시작 이미지만 쓰므로 새 기기가 나오면 더한다. */
const IPHONE_SCREENS = [
  [375, 667, 2],
  [414, 896, 2],
  [375, 812, 3],
  [414, 896, 3],
  [390, 844, 3],
  [428, 926, 3],
  [393, 852, 3],
  [430, 932, 3],
  [402, 874, 3],
  [440, 956, 3],
] as const;

const SCHEMES = ['light', 'dark'] as const;

export const SPLASH_SCREENS = IPHONE_SCREENS.flatMap(([width, height, ratio]) =>
  SCHEMES.map((scheme) => ({
    id: `${width * ratio}x${height * ratio}-${scheme}`,
    width: width * ratio,
    height: height * ratio,
    scheme,
    media: `(device-width: ${width}px) and (device-height: ${height}px) and (-webkit-device-pixel-ratio: ${ratio}) and (orientation: portrait) and (prefers-color-scheme: ${scheme})`,
  })),
);
