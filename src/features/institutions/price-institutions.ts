/** 비급여 진료비를 공개하지 않는 종별(약국·조산원·보건기관·비요양기관)은 필터에 두면 고를 때마다 0건이라 뺀다. */
const NO_PRICE_CODES = new Set([
  '61',
  '71',
  '72',
  '73',
  '75',
  '81',
  '99',
  'AA',
]);

export function isPricedInstitution(code: string) {
  return !NO_PRICE_CODES.has(code);
}
