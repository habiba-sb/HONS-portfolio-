// Room layouts: the hub and one small room per level. Coordinates are logical pixels; (x, y) is an object's ground point.
import type { LevelId } from '../content/levels';
import { C } from '../engine/palette';

export type RoomId = 'hub' | LevelId;
export type ObjKind = 'portal' | 'exit' | 'terminal' | 'console' | 'pedestal' | 'lectern' | 'telescope' | 'ship';

export interface WorldObj {
  id: string;
  kind: ObjKind;
  x: number;
  y: number;
  label: string;
  /** what happens on interact: enter:<level> | hub | panel:<id> | dialog:<id> */
  action: string;
  level?: LevelId;      // for portals: the destination level
  item?: string;        // progress item this object reveals (shows a "!" marker until viewed)
  classIdx?: number;    // Reflection Archive pedestals
  solid?: number;       // collision radius
}

export interface Theme { pattern?: 'grid' | 'diamond' | 'dots' | 'planks'; floor: [string, string]; line: string; rim: string; rimDark: string; accent: string; planets: { x: number; y: number; r: number; cols: [string, string, string]; ring?: string }[] }

export interface Room { id: RoomId; title: string; w: number; h: number; spawn: { x: number; y: number }; theme: Theme; objs: WorldObj[]; path?: boolean }

const exit = (x: number, y: number): WorldObj => ({ id: 'exit', kind: 'exit', x, y, label: 'Return to Hub', action: 'hub', solid: 0 });

export const rooms: Record<RoomId, Room> = {
  hub: {
    id: 'hub', title: 'Star Hub', w: 560, h: 420, spawn: { x: 280, y: 380 }, path: true,
    theme: { floor: ['#1B2350', '#1E2858'], line: '#2A3570', rim: '#3B2F6E', rimDark: '#22184A', accent: C.cyan,
      planets: [{ x: -60, y: -30, r: 26, cols: [C.pink, C.magenta, C.purple], ring: C.lav }, { x: 640, y: 90, r: 14, cols: [C.lav, C.cyan, C.ultra] }] },
    objs: [
      { id: 'p-player', kind: 'portal', x: 110, y: 330, label: 'Meet the Player', action: 'enter:player', level: 'player', solid: 11 },
      { id: 'p-inner', kind: 'portal', x: 120, y: 190, label: 'The Inner Universe', action: 'enter:inner', level: 'inner', solid: 11 },
      { id: 'p-archive', kind: 'portal', x: 250, y: 105, label: 'Five Worlds, Five Perspectives', action: 'enter:archive', level: 'archive', solid: 11 },
      { id: 'p-interview', kind: 'portal', x: 410, y: 125, label: 'Beyond the Classroom', action: 'enter:interview', level: 'interview', solid: 11 },
      { id: 'p-cv', kind: 'portal', x: 455, y: 270, label: 'Player Profile', action: 'enter:cv', level: 'cv', solid: 11 },
      { id: 'p-final', kind: 'portal', x: 300, y: 245, label: 'What I Take With Me', action: 'enter:final', level: 'final', solid: 11 },
    ],
  },
  player: {
    id: 'player', title: 'Launch Bay', w: 400, h: 290, spawn: { x: 200, y: 185 },
    theme: { floor: ['#1A2C6E', '#1D3178'], line: '#2A44A0', rim: '#2140AB', rimDark: '#14245A', accent: C.cyan,
      planets: [{ x: 470, y: -20, r: 30, cols: [C.lav, C.cyan, C.ultra], ring: C.gold }] },
    objs: [
      { id: 't-id', kind: 'terminal', x: 85, y: 125, label: 'Player ID', action: 'panel:player-id', item: 'id', solid: 8 },
      { id: 't-origin', kind: 'terminal', x: 160, y: 90, label: 'Origin Log', action: 'dialog:origin', item: 'origin', solid: 8 },
      { id: 't-interests', kind: 'terminal', x: 240, y: 90, label: 'Side Quests', action: 'dialog:interests', item: 'interests', solid: 8 },
      { id: 't-journey', kind: 'terminal', x: 315, y: 125, label: 'Mission Brief', action: 'dialog:journey', item: 'journey', solid: 8 },
      exit(200, 255),
    ],
  },
  cv: {
    id: 'cv', title: 'Records Vault', w: 320, h: 240, spawn: { x: 160, y: 170 },
    theme: { pattern: 'diamond', floor: ['#2B2150', '#30255A'], line: '#3F3170', rim: '#7046A7', rimDark: '#3E2766', accent: C.gold,
      planets: [{ x: -40, y: 10, r: 20, cols: [C.gold, C.amber, C.purple] }] },
    objs: [
      { id: 'c-cv', kind: 'console', x: 160, y: 105, label: 'CV Console', action: 'panel:cv', item: 'cv', solid: 16 },
      exit(160, 210),
    ],
  },
  archive: {
    id: 'archive', title: 'Reflection Archive', w: 500, h: 300, spawn: { x: 250, y: 205 },
    theme: { pattern: 'diamond', floor: ['#2E1B4A', '#341F53'], line: '#4A2C6C', rim: '#C051A5', rimDark: '#6B2A62', accent: C.pink,
      planets: [{ x: 560, y: 20, r: 22, cols: [C.pink, C.magenta, C.purple], ring: C.orchid }, { x: -50, y: 160, r: 10, cols: [C.gold, C.amber, C.purple] }] },
    objs: [
      { id: 'pd-1', kind: 'pedestal', x: 80, y: 155, label: 'Debate', action: 'panel:class-1', item: 'class-1', classIdx: 0, solid: 8 },
      { id: 'pd-2', kind: 'pedestal', x: 165, y: 105, label: 'Guest Speaker: Dr. Yousri', action: 'panel:class-2', item: 'class-2', classIdx: 1, solid: 8 },
      { id: 'pd-3', kind: 'pedestal', x: 250, y: 85, label: 'Honors Marketplace', action: 'panel:class-3', item: 'class-3', classIdx: 2, solid: 8 },
      { id: 'pd-4', kind: 'pedestal', x: 335, y: 105, label: 'Media Literacy', action: 'panel:class-4', item: 'class-4', classIdx: 3, solid: 8 },
      { id: 'pd-5', kind: 'pedestal', x: 420, y: 155, label: 'Intercultural Potluck', action: 'panel:class-5', item: 'class-5', classIdx: 4, solid: 8 },
      exit(250, 265),
    ],
  },
  interview: {
    id: 'interview', title: 'Observatory Library', w: 320, h: 240, spawn: { x: 160, y: 165 },
    theme: { pattern: 'planks', floor: ['#132A55', '#16305F'], line: '#1F3D75', rim: '#2140AB', rimDark: '#0B1C3B', accent: C.cyan,
      planets: [{ x: 380, y: 0, r: 24, cols: [C.cyan, C.ultra, C.navy], ring: C.lav }] },
    objs: [
      { id: 'l-book', kind: 'lectern', x: 160, y: 105, label: 'The Interview Report', action: 'panel:flipbook', item: 'last-page', solid: 10 },
      exit(160, 210),
    ],
  },
  inner: {
    id: 'inner', title: 'The Inner Universe', w: 340, h: 250, spawn: { x: 170, y: 175 },
    theme: { pattern: 'dots', floor: ['#221640', '#271A49'], line: '#35245E', rim: '#7A4BA8', rimDark: '#3A2260', accent: C.orchid,
      planets: [{ x: -50, y: -10, r: 28, cols: [C.orchid, C.violet, C.mirage], ring: C.pink }] },
    objs: [
      { id: 'tel', kind: 'telescope', x: 170, y: 105, label: 'Star Telescope', action: 'panel:inner', item: 'm1', solid: 9 },
      exit(170, 220),
    ],
  },
  final: {
    id: 'final', title: 'Final Launch Pad', w: 360, h: 260, spawn: { x: 180, y: 185 },
    theme: { pattern: 'grid', floor: ['#2A1E46', '#30224F'], line: '#46306A', rim: '#F6D48F', rimDark: '#9C7A45', accent: C.gold,
      planets: [{ x: 430, y: 30, r: 34, cols: [C.gold, C.pink, C.magenta], ring: C.lav }] },
    objs: [
      { id: 'ship', kind: 'ship', x: 180, y: 110, label: 'Board the Ship', action: 'panel:final', item: 'mission', solid: 16 },
      exit(180, 228),
    ],
  },
};

/** Where the player appears in the hub after leaving a level (in front of that level's portal). */
export function hubSpawnFor(level: LevelId) {
  const p = rooms.hub.objs.find((o) => o.level === level)!;
  return { x: p.x, y: p.y + 24 };
}
