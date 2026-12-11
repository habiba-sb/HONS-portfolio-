// Single source of truth for game colours — taken from the two reference palettes
// (docs/references/palette-galaxy.jpg and palette-starry-sky.jpg).
export const C = {
  void: '#080A16',
  mirage: '#131627',
  navy: '#0B1C3B',
  deep: '#14245A',
  ultra: '#2140AB',
  purple: '#7046A7',
  violet: '#7A4BA8',
  magenta: '#C051A5',
  orchid: '#D58BE8',
  pink: '#EA9BBC',
  cyan: '#6EC9E8',
  lav: '#C8D4F6',
  gold: '#F6D48F',
  amber: '#D9A45E',
  white: '#FFF8F0',
  // character
  skin: '#F6D9C4', skinS: '#E2B79B',
  hair: '#3A2219', hairH: '#5E3A28',
  frame: '#131627', lens: '#C8D4F6', glint: '#FFFFFF',
} as const;
