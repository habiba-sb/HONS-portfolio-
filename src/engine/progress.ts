// Player progress: which items were viewed, which levels are complete/unlocked. Persisted in localStorage.
import { useSyncExternalStore } from 'react';
import { levels, type LevelId } from '../content/levels';
import { load, save } from './storage';

export interface Progress {
  read: Record<string, boolean>;   // "<levelId>:<itemId>" → true
  explorer: boolean;               // unlock all levels
  tutorialSeen: boolean;
  introSeen: boolean;
  finished: boolean;
}

const empty: Progress = { read: {}, explorer: false, tutorialSeen: false, introSeen: false, finished: false };
let state: Progress = { ...empty, ...load<Partial<Progress>>('progress', {}) };
const subs = new Set<() => void>();
function set(p: Progress) { state = p; save('progress', p); subs.forEach((f) => f()); }

export const progressStore = {
  get: () => state,
  subscribe: (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; },
  /** Marks an item as viewed; returns the level id if this completed the level. */
  markRead(level: LevelId, item: string): LevelId | null {
    const k = `${level}:${item}`;
    if (state.read[k]) return null;
    const was = isComplete(state, level);
    set({ ...state, read: { ...state.read, [k]: true } });
    return !was && isComplete(state, level) ? level : null;
  },
  update(p: Partial<Progress>) { set({ ...state, ...p }); },
  reset() { set({ ...empty, tutorialSeen: state.tutorialSeen }); },
};

export const useProgress = () => useSyncExternalStore(progressStore.subscribe, progressStore.get);

export const isRead = (p: Progress, level: LevelId, item: string) => !!p.read[`${level}:${item}`];
export const readCount = (p: Progress, level: LevelId) => levels.find((l) => l.id === level)!.items.filter((i) => isRead(p, level, i)).length;
export const isComplete = (p: Progress, level: LevelId) => readCount(p, level) === levels.find((l) => l.id === level)!.items.length;
export function isUnlocked(p: Progress, level: LevelId) {
  const i = levels.findIndex((l) => l.id === level);
  return p.explorer || i === 0 || isComplete(p, levels[i - 1].id);
}
export const hasAnyProgress = (p: Progress) => Object.keys(p.read).length > 0 || p.introSeen;
