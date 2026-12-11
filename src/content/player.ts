// LEVEL 01 — Meet the Player. Facts come from the CV and the Personal Manifesto;
// dialogue lines are quoted from the Manifesto and the Overall Course Reflection without rewording.
export const playerCard = {
  name: 'Habiba Balboul',
  stats: [
    ['Age', '19'],
    ['Origin', 'Egypt → Qatar'],
    ['Class', 'Mechatronics Engineering'],
    ['Year', 'Sophomore'],
    ['Guild', 'Qatar University · Honors Program'],
    ['Languages', 'Arabic, English'],
    ['Values', 'Fairness · Honesty · Integrity · Compassion'],
    ['Hobbies', 'Cooking & baking · Reading'],
  ] as [string, string][],
  motto: 'I do not aspire to live an extraordinary life by the world’s standards. I aspire to live a meaningful one by my own.',
};

export type Line = string | { speaker: string; text: string };
export interface Dialogue { id: string; title: string; speaker: string; lines: Line[] }

export const playerDialogues: Dialogue[] = [
  { id: 'origin', title: 'Origin Log', speaker: 'HABIBA', lines: [
    'I was born and raised in Egypt until the age of eight, when my family and I moved to Qatar.',
    'Moving to Qatar meant leaving behind everything familiar and starting over in a place where we had no relatives or established friendships. It was an experience that made me appreciate human connections deeply.',
    'I believe the people we meet, the bonds we build, and the love we share are among the most meaningful parts of life.',
  ] },
  { id: 'interests', title: 'Side Quests', speaker: 'HABIBA', lines: [
    'Outside academics, I enjoy cooking and baking, especially when I get to make something for people I love.',
    'I also love consuming different forms of media, particularly books. To me, reading is one of the closest things to experiencing a thousand different lives without actually living them.',
    'Beyond that, I have always liked the idea of building things that serve a purpose beyond their technical achievement.',
  ] },
  { id: 'journey', title: 'Mission Brief', speaker: 'HABIBA', lines: [
    'Looking back at my experience in Introduction to Honors, I can confidently say that it was much more than just an introductory course.',
    'It was an opportunity to discover new things about myself, my thought processes, and my perspectives, including aspects I appreciate and others I realized I need to work on and improve.',
    'I did not want to repeat the same experience and graduate with nothing but a degree.',
    { speaker: 'SYSTEM', text: 'This universe holds six levels. Each one reveals a part of the HONS 102 journey. Step into the HUB portal to continue.' },
  ] },
];
