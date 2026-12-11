import manifestoJson from './manifesto.json';
import classJson from './class-reflections.json';
import finalJson from './final-reflection.json';

export interface Section { n: number; title: string; paragraphs: string[] }
export const manifesto = manifestoJson as { title: string; sections: Section[] };
export const classReflections = classJson as { title: string; sections: Section[] };
export const finalReflection = finalJson as { title: string; paragraphs: string[] };

/** Visual identity for each class in the Reflection Archive (Level 03). */
export const classStyles = [
  { icon: 'debate', color: '#7046A7', glow: '#2140AB', tag: 'Blue vs. Purple' },
  { icon: 'controller', color: '#2140AB', glow: '#6EC9E8', tag: 'Games & the mind' },
  { icon: 'basbousa', color: '#D9A45E', glow: '#F6D48F', tag: 'A little bakery' },
  { icon: 'phone', color: '#C051A5', glow: '#EA9BBC', tag: 'Screens & selves' },
  { icon: 'pot', color: '#7A4BA8', glow: '#D58BE8', tag: 'The perfect ending' },
] as const;

/** Chapter labels used in the Level 06 storytelling sequence (one per paragraph). */
export const finalChapters = ['Looking Back', 'The People', 'Finding My Voice', 'Thinking Critically', 'Moving Forward', 'What I Take With Me'];
