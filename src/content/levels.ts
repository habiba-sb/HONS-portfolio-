// Level metadata: names, descriptions, colours and the items a visitor must view to complete each level.
export type LevelId = 'player' | 'cv' | 'archive' | 'interview' | 'inner' | 'final';

export interface LevelMeta {
  id: LevelId;
  num: string;
  name: string;
  subtitle: string;
  description: string;
  planet: [string, string, string]; // light, mid, dark colours of the level's planet
  items: string[];                  // item ids that must be viewed to complete the level
}

export const levels: LevelMeta[] = [
  { id: 'player', num: '01', name: 'Meet the Player', subtitle: 'Launch Bay',
    description: 'Every journey begins with a single step. Meet the explorer.',
    planet: ['#C8D4F6', '#6EC9E8', '#2140AB'], items: ['id', 'origin', 'interests', 'journey'] },
  { id: 'cv', num: '02', name: 'Player Profile', subtitle: 'My CV',
    description: 'The records vault: my complete CV, as one page.',
    planet: ['#F6D48F', '#D9A45E', '#7046A7'], items: ['cv'] },
  { id: 'archive', num: '03', name: 'Reflection Archive', subtitle: 'Five Classes, Five Perspectives',
    description: 'Five classes from Introduction to Honors, each with its own memory crystal.',
    planet: ['#EA9BBC', '#C051A5', '#7046A7'], items: ['class-1', 'class-2', 'class-3', 'class-4', 'class-5'] },
  { id: 'interview', num: '04', name: 'Behind the Innovation', subtitle: 'The Entrepreneurial Interview',
    description: 'A special publication found in the observatory library.',
    planet: ['#6EC9E8', '#2140AB', '#0B1C3B'], items: ['last-page'] },
  { id: 'inner', num: '05', name: 'The Inner Universe', subtitle: 'Personal Manifesto',
    description: 'My story, values and philosophy, charted as a constellation.',
    planet: ['#D58BE8', '#7A4BA8', '#131627'], items: ['m1', 'm2', 'm3', 'm4', 'm5', 'm6'] },
  { id: 'final', num: '06', name: 'What I Take With Me', subtitle: 'The Journey So Far',
    description: 'The final flight: my overall reflection on Introduction to Honors.',
    planet: ['#F6D48F', '#EA9BBC', '#C051A5'], items: ['mission'] },
];

export const levelById = (id: LevelId) => levels.find((l) => l.id === id)!;
