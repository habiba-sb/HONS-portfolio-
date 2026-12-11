// Pixel-art sprites as text grids. Each character maps to a colour in its key; '.' is transparent.
// Rows shorter than the widest row are padded on the right.
import { C } from './palette';

export type Key = Record<string, string>;
export interface SpriteDef { rows: string[]; key: Key; outline?: string }

const avatarKey: Key = {
  h: C.hair, H: C.hairH, s: C.skin, S: C.skinS, g: C.frame, G: C.lens, w: C.glint,
  j: C.purple, J: '#4E2F7A', c: C.gold, p: '#1A2C78', b: C.mirage,
};

// ---- Player avatar: dark brown curly hair, thick-framed glasses, no facial features ----
const headFront = [
  '....hh.hh.hh....',
  '..hhHhhhhHhhhh..',
  '.hhhhHhhhhhHhhh.',
  '.hHhhhhhhhhhhhh.',
  'hhhhsshhhsshhhhh',
  'hhhsssssssssshhh',
  'hhhggggggggggHhh',
  'hhhgwGgssgwGghhh',
  'hhhggggssgggghhh',
  'hHhsssssssssshhh',
  'hhhhSssssssShhHh',
  '.hhhh.SSSS.hhhh.',
];
const bodyFront = [
  '.hhjjjccccjjjhh.',
  '..jjjjjccjjjjj..',
  '.sjjjjjccjjjjjs.',
  '.sJjjjjccjjjjJs.',
  '..JJJJJJJJJJJJ..',
];
const legsFront = {
  a: ['...pppp..pppp...', '...pppp..pppp...', '...bbbb..bbbb...'],
  b: ['...pppp..pppp...', '...bbbb..pppp...', '.........bbbb...'],
  c: ['...pppp..pppp...', '...pppp..bbbb...', '...bbbb.........'],
};
const headBack = [
  '....hh.hh.hh....',
  '..hhHhhhhHhhhh..',
  '.hhhhHhhhhhHhhh.',
  '.hHhhhhhhhhhhhh.',
  'hhhhhhHhhhhhhhhh',
  'hhHhhhhhhhhHhhhh',
  'ghhhhhhhhhhhhhhg',
  'hhhhHhhhhhHhhhhh',
  'hhhhhhhhhhhhhhhh',
  'hHhhhhhHhhhhhhhh',
  'hhhhhhhhhhhhhhHh',
  '.hhhhhhhhhhhhhh.',
];
const bodyBack = [
  '.hhjjjjjjjjjjhh.',
  '..jjjjjjjjjjjj..',
  '.sjjjjjjjjjjjjs.',
  '.sJjjjjjjjjjjJs.',
  '..JJJJJJJJJJJJ..',
];
const headSide = [
  '.....hh.hh......',
  '...hhhHhhhhh....',
  '..hhHhhhhHhhh...',
  '.hhhhhhhhhhhhh..',
  '.hhhhhhhhshhsh..',
  '.hhhhhhhssssss..',
  '.hhhhhhgggggggg.',
  '.hhHhhhhsgwGgs..',
  '.hhhhhhhsgggg...',
  '.hhhhHhhssssss..',
  '..hhhhhhSssss...',
  '..hhhhh.SSS.....',
];
const bodySide = [
  '...hhjjjccjj....',
  '....jjjjjjjj....',
  '....jjjsjjjj....',
  '....jjjsjjjj....',
  '....JJJJJJJJ....',
];
const legsSide = {
  a: ['.....pppppp.....', '......pppp......', '......bbbb......'],
  b: ['.....pppppp.....', '....pp....pp....', '...bb......bb...'],
};

const mk = (rows: string[]): SpriteDef => ({ rows, key: avatarKey, outline: C.void });
export const avatar = {
  down: [mk([...headFront, ...bodyFront, ...legsFront.a]), mk([...headFront, ...bodyFront, ...legsFront.b]),
         mk([...headFront, ...bodyFront, ...legsFront.a]), mk([...headFront, ...bodyFront, ...legsFront.c])],
  up: [mk([...headBack, ...bodyBack, ...legsFront.a]), mk([...headBack, ...bodyBack, ...legsFront.b]),
       mk([...headBack, ...bodyBack, ...legsFront.a]), mk([...headBack, ...bodyBack, ...legsFront.c])],
  side: [mk([...headSide, ...bodySide, ...legsSide.a]), mk([...headSide, ...bodySide, ...legsSide.b]),
         mk([...headSide, ...bodySide, ...legsSide.a]), mk([...headSide, ...bodySide, ...legsSide.b])],
};

// ---- Spaceship (side view, facing right) ----
export const ship: SpriteDef = {
  outline: C.void,
  key: { c: C.lav, C: '#9AA8D8', w: C.white, m: C.magenta, M: '#8A3478', b: C.ultra, B: C.navy, g: C.cyan, y: C.gold },
  rows: [
    '..............wwww..............',
    '............wwccccCC............',
    '..mm......wwccccccccCC..........',
    '..mMm...wwccbbbbccccccCC........',
    '..mMMm.wcccbgwBbccccccccCC......',
    '..mMMmwcccbgggBbcccccccccccCC...',
    '...mMmcccccbBBbccccccccccccccC..',
    '..yymmmmmmmmmmmmmmmmmmmmmmmmmmm.',
    '..yyMMMMMMMMMMMMMMMMMMMMMMMMMMM.',
    '...mMmCCcccccccccccccccccccCCC..',
    '..mMMmwCCCccccccccccccccCCCC....',
    '..mMMm.wCCCCCCCCCCCCCCCCCC......',
    '..mMm.....CC.......CC...........',
    '..mm.....CCCC.....CCCC..........',
  ],
};

// ---- Props ----
export const terminal: SpriteDef = {
  outline: C.void,
  key: { f: '#2A3570', F: '#1B2350', s: C.cyan, S: '#3D8FB5', l: C.lav, y: C.gold, m: C.magenta },
  rows: [
    'ffffffffffffff',
    'fSSSSSSSSSSSSf',
    'fSsssssssssssf',
    'fSsllllsssssSf',
    'fSsssssssssssf',
    'fSslllllllsssf',
    'fSsssssssssssf',
    'fSsllllsssssSf',
    'ffffffffffffff',
    '..FFFFFFFFFF..',
    '...ffffffff...',
    '....FFFFFF....',
    '....ffffff....',
    '...FFFFFFFF...',
    '..fyfmfyfmfyf.',
    '..FFFFFFFFFFF.',
  ],
};

export const lectern: SpriteDef = {
  outline: C.void,
  key: { w: '#5A3A6E', W: '#3E2752', p: C.white, P: '#D9CFE8', r: C.ultra, R: '#16307F', y: C.gold },
  rows: [
    '..rrrrrr.rrrrrr..',
    '.rpppppprppppppr.',
    '.rpPPPPprpPPPPpr.',
    '.rppppppyppppppr.',
    '.rpPPPPprpPPPpPr.',
    '.RRRRRRRRRRRRRRR.',
    '..wwwwwwwwwwwww..',
    '...WWWWWWWWWWW...',
    '......wwwww......',
    '......WwwwW......',
    '......wwwww......',
    '......WwwwW......',
    '....wwwwwwwww....',
    '...WWWWWWWWWWW...',
  ],
};

export const telescope: SpriteDef = {
  outline: C.void,
  key: { t: C.violet, T: '#4E2F7A', l: C.lav, y: C.gold, g: C.cyan, s: '#2A3570' },
  rows: [
    '..............ll',
    '............ltTy',
    '..........lttTTy',
    '........lttTTT..',
    '......lttTTT....',
    '....gttTTT......',
    '...ggTTT........',
    '....T.ss........',
    '......ss........',
    '.....s..s.......',
    '....s....s......',
    '...s......s.....',
    '..ss......ss....',
  ],
};

export const lock: SpriteDef = {
  outline: C.void,
  key: { y: C.gold, Y: C.amber, k: C.mirage },
  rows: ['..yyy..', '.y...y.', '.y...y.', 'yyyyyyy', 'YYYkYYY', 'yyykyyy', 'YYYYYYY'],
};

export const star: SpriteDef = {
  outline: C.void, key: { y: C.gold, w: C.white },
  rows: ['...y...', '...y...', '.yywyy.', 'yywwwyy', '.yywyy.', '..y.y..', '.y...y.'],
};

// ---- Class icons for the Reflection Archive crystals (Level 03) ----
export const classIcons: Record<string, SpriteDef> = {
  debate: { outline: C.void, key: { b: C.ultra, p: C.purple, w: C.white },
    rows: ['bbbbbb.....', 'bwwwwb.....', 'bbbbbb.....', '.b..pppppp.', '....pwwwwp.', '....pppppp.', '.........p.'] },
  controller: { outline: C.void, key: { k: '#2A3570', w: C.lav, m: C.magenta, c: C.cyan },
    rows: ['.kkkkkkkkk.', 'kkwkkkkkmkk', 'kwwwkkkckmk', 'kkwkkkkkckk', 'kkkk...kkkk', '.kk.....kk.'] },
  basbousa: { outline: C.void, key: { y: C.gold, a: C.amber, w: C.white, s: '#8A5A2B' },
    rows: ['.ayayayaya.', 'ayawayawaya', 'yayayayayay', 'aywayaywaya', 'sssssssssss', '.sssssssss.'] },
  phone: { outline: C.void, key: { k: C.mirage, s: C.pink, m: C.magenta, w: C.white },
    rows: ['.kkkkkk.', '.kssssk.', '.kswmsk.', '.ksmmsk.', '.kswwsk.', '.kssssk.', '.kkwkkk.', '.kkkkkk.'] },
  pot: { outline: C.void, key: { p: C.violet, P: '#4E2F7A', w: C.white, y: C.gold },
    rows: ['..w..w..w..', '...w..w..w.', '.yyyyyyyyy.', 'pppppppppppp', '.pppppppppp.', '.PPPPPPPPPP.', '..PPPPPPPP..'] },
};

// ---- Floor decoration: small crystal clusters ----
const crystalRows = [
  '...w.....',
  '..cWc....',
  '..cCc..w.',
  '.wcCc.cWc',
  'cWccCccCc',
  'cCccCccCc',
  '.ddddddd.',
];
export const crystals: SpriteDef[] = [
  { outline: C.void, rows: crystalRows, key: { c: C.violet, C: C.orchid, W: C.white, w: C.lav, d: '#2A1E46' } },
  { outline: C.void, rows: crystalRows, key: { c: C.ultra, C: C.cyan, W: C.white, w: C.lav, d: '#14245A' } },
  { outline: C.void, rows: crystalRows, key: { c: C.magenta, C: C.pink, W: C.white, w: C.gold, d: '#3E1E46' } },
];
