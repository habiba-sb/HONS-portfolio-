// Beyond the Classroom — Entrepreneurial Interview Report (transcribed verbatim from "Interview_Report_book.pdf").
// Content is written here in reading order (grouped roughly as in the PDF). The flipbook flows it onto as many
// fixed-size pages as needed (see src/levels/Flipbook.tsx), so text is never cut off. A numbered heading ('h') or a
// photo collage always starts a new page.
import building from '../assets/interview/emerson-building.jpg';
import portrait from '../assets/interview/mazen-ghannam.png';
import trip1 from '../assets/interview/field-trip-1.jpg';
import trip2 from '../assets/interview/field-trip-2.jpg';
import trip3 from '../assets/interview/field-trip-3.jpg';
import trip4 from '../assets/interview/field-trip-4.jpg';
import plant from '../assets/interview/plant-model.jpg';

export type Block =
  | { t: 'h'; n?: number; text: string }          // numbered section heading
  | { t: 'sub'; text: string }                   // sub heading
  | { t: 'p'; text: string; cont?: boolean }      // cont: continues a paragraph from the previous page
  | { t: 'list'; ordered?: boolean; items: string[]; boxed?: boolean; start?: number }
  | { t: 'timeline'; items: { when: string; role: string; note?: string }[] }
  | { t: 'qa'; q: string; a: string[] }
  | { t: 'img'; src: string; alt: string; caption?: string; round?: boolean; float?: 'right'; h?: number }
  | { t: 'photos'; items: { src: string; alt: string }[]; caption: string }
  | { t: 'defs'; items: { term: string; text: string }[] };

export interface Page { kind?: 'cover' | 'back' | 'blank'; blocks: Block[]; section?: string; end?: boolean }

export const interviewMeta = {
  title: ['ENTREPRENEURIAL', 'INTERVIEW', 'REPORT'],
  subtitle: 'An Interview with Mr. Mazen Ghannam',
  role: 'Qatar and Kuwait Global Strategic Accounts Director, Emerson Automation Solutions',
  preparedBy: ['Prepared by: Habiba Balboul', 'Student ID: 202505351', 'HONS 102', '15/11/2026'],
  cover: building,
};

export const interviewPages: Page[] = [
  { kind: 'cover', blocks: [] },
  {
    blocks: [
      { t: 'h', n: 1, text: 'Introduction' },
      { t: 'sub', text: 'Why I chose Mr. Mazen' },
      { t: 'p', text: 'As a second-year Mechatronics Engineering student, I often ask myself what kind of engineer I will become and whether I can stand out in such a demanding field. I chose to interview Mr. Mazen Ghannam because his career answers a question I cannot yet answer for myself: how does an engineer grow from a technical graduate into a business leader? He started as a site engineer in Lebanon in 2005 and today leads Emerson\'s strategic accounts in Qatar and Kuwait. His path combines the two things I am most curious about: engineering and working with people.' },
      { t: 'sub', text: 'How contact was established' },
      { t: 'p', text: 'I met Mr. Mazen during a university field trip to Emerson in Doha. I had a different plan for this assignment, but when I heard him speak I decided to take the chance and asked him for an interview in person. He agreed, and the interview took place in person on 5/11/2026 and lasted about 40 minutes. He told me that this kind of courage, to stand out, to ask and to listen, is one of the things that separates one graduate from another.' },
      { t: 'sub', text: 'His role and organisation' },
      { t: 'p', text: 'Emerson is a global automation company that provides control systems, software and services to industries such as oil and gas and petrochemicals. As Qatar and Kuwait Global Strategic Accounts Director, Mr. Mazen is responsible for Emerson\'s relationships with its largest customers in both countries. In practice, he stands between two worlds. He understands what the customer\'s business needs, translates it for the engineering teams who build the solution, and presents the result to senior leaders in terms of value: a more reliable plant, higher production and a safer facility.' },
      { t: 'sub', text: 'Interview objectives' },
      { t: 'list', ordered: true, boxed: true, items: [
        'Understand the path from engineering graduate to leadership.',
        'Learn which skills beyond technical knowledge make an engineer stand out.',
        'Find out how to start building those skills while still at university.',
        'Get advice on dealing with self-doubt and unclear career decisions.',
      ] },
    ],
  },
  {
    blocks: [
      { t: 'h', n: 2, text: 'Profile and Career Pathway' },
      { t: 'img', src: portrait, alt: 'Portrait of Mr. Mazen Ghannam', round: true, float: 'right' },
      { t: 'p', text: 'Mr. Mazen holds a Bachelor of Engineering in Power and Control Systems and graduated in 2005. He has built a career of more than twenty years across Lebanon, Saudi Arabia and Qatar.' },
      { t: 'sub', text: 'Career timeline' },
      { t: 'timeline', items: [
        { when: '2005', role: 'Site Engineer, RAMCO (Lebanon)', note: 'Checked shop drawings for power, lighting, HVAC and low-current systems.' },
        { when: '2006', role: 'Design and Project Engineer, Saudi Electronic Trading Company', note: 'Designed fire-fighting and fire-detection systems.' },
        { when: '2006 to 2009', role: 'Industrial Technical-Sales Engineer, Schneider Electric (Saudi Arabia)', note: 'Supported partners with automation, drives, low-voltage and medium-voltage solutions.' },
        { when: '2009 to 2011', role: 'Key Accounts Sales Manager, Fluke Corporation', note: 'Managed Saudi Aramco, SABIC and Saudi Electricity Company.' },
        { when: '2011 to 2016', role: 'Services Sales Manager, Northern Region, Emerson (Doha)', note: 'Managed oil and gas customers in Qatar, Kuwait, Jordan and Iraq.' },
        { when: '2016 to 2021', role: 'Qatar Petroleum Strategic Account Manager, Emerson' },
        { when: '2021 to 2025', role: 'Qatar Global Strategic Account Director, Emerson' },
        { when: '2025 to present', role: 'Qatar and Kuwait Global Strategic Accounts Director, Emerson' },
      ] },
      { t: 'sub', text: 'What stands out in his pathway' },
      { t: 'p', text: 'No step was a jump. Each role kept his engineering base and added one new layer: first products, then customers, then key accounts, then strategy. This matters to me because I am still exploring my own direction, and his path shows that a career can be built one layer at a time without knowing the final destination on the first day.' },
      { t: 'sub', text: 'Qualities that define him' },
      { t: 'defs', items: [
        { term: 'Clear vision:', text: 'he sets a big but achievable dream and plans the steps towards it.' },
        { term: 'Person-centred communication:', text: 'his motto is "people buy from people".' },
        { term: 'Continuous learning:', text: 'he reads, takes courses and records himself to improve.' },
        { term: 'Gratitude and faith:', text: 'he plans carefully, then accepts the result without regret.' },
      ] },
    ],
  },
  {
    blocks: [
      { t: 'h', n: 3, text: 'Interview Questions and Notes' },
      { t: 'qa', q: 'Q1. What were your biggest challenges as an engineering student, and did you ever doubt yourself?', a: ['Doubt is normal, and it usually starts as doubt about yourself, not about engineering. Clarity came step by step as he moved from general engineering into electrical. He overcame doubt by looking at people who had already succeeded: "If he can do it, I can do it." Nothing can stop you if you really want it.'] },
      { t: 'qa', q: 'Q2. You began in Lebanon. How did you envision your future when you were starting out?', a: ['When he graduated, options at home were limited, so graduates looked to the Gulf, Europe, the US or Australia. His graduation project used technology from an international company, and joining that company became his first dream. It took him to Saudi Arabia. His advice: make your dream big but achievable, plan the steps, and accept that the dream will change with time.'] },
      { t: 'qa', q: 'Q3. What motivated your move from site engineering to sales and strategic accounts, and how did engineering help?', a: ['The transition was not massive, because every role still used his engineering. An engineering degree opens multiple doors. In sales and service it gives authority and confidence, because you cannot sell a product you do not understand, and you cannot convince others before you convince yourself. Business skills can be learned over time or through a master\'s degree later.'] },
      { t: 'qa', q: 'Q4. What distinguishes engineers who grow into leadership?', a: ['Being strategic in decisions, contractual knowledge, emotional intelligence, reading the room, listening and presentation skills. These grow with time, but only if you work on them on purpose.'] },
    ],
  },
  {
    blocks: [
      { t: 'qa', q: 'Q5. What does your role look like in practice?', a: ['"People buy from people." A first order delivered on time creates trust, trust becomes a relationship, and relationships become recommendations and a network. Strategic accounts are approached from the top down and from the bottom up: he speaks to executives while his team speaks to engineers and technicians. Executives do not want specifications. They want business value: reliability, production and safety. On AI, he said it helps you prepare and compare options, but decisions built on trust, negotiation and responsibility stay with people.'] },
      { t: 'qa', q: 'Q6. Was communication a natural talent or a skill you developed?', a: ['Developed. He attended presentation courses and still records himself to study his eye contact, hand movements and how he moves in the room. In his words, it "will not come by nature".'] },
      { t: 'qa', q: 'Q7. What should I prioritise to become a competitive graduate?', a: ['Listening first. His father told him that we were created with two ears and one mouth so that we listen more than we talk. Be the last one who speaks: read the room, hear every opinion, then give a considered view. After that come communication and presentation skills.'] },
    ],
  },
  {
    blocks: [
      { t: 'qa', q: 'Q8. What is the difference between a good student and a valuable professional?', a: ['If you want to be different, you have to do something different. Good marks matter and open doors, but the gap is closed by "side steps": reading books, attending seminars inside and outside university, listening to podcasts, and asking experienced people how they succeeded. He stressed that all of these are free.'] },
      { t: 'qa', q: 'Q9. Were there setbacks or uncertain decisions, and what did they teach you?', a: ['He does not regret any decision, because each was made carefully with the experience he had at the time. He plans, then accepts the outcome with faith. For students who are unsure of their direction, internships are where "you will find yourself". Some of his own interns received job offers before their internship ended. "Nothing is perfect, but you make it perfect yourself."'] },
      { t: 'qa', q: 'Q10. What would you tell your younger self, and a student who doubts her abilities?', a: ['"Do what you are doing today": talk to people with experience. In his time nobody advised students to do this. He would have set goals from university and built more connections. His motivation came from friends, from people a few years ahead of him, and from wanting to make his parents proud. His aim is to be rich in knowledge and in value.'] },
    ],
  },
  {
    blocks: [
      { t: 'photos', caption: 'Inside Emerson, Doha, during our university field trip.', items: [
        { src: trip1, alt: 'Students in a meeting room at Emerson' },
        { src: trip2, alt: 'A certificate display at the Emerson Solutions Center' },
        { src: trip3, alt: 'A large screen showing an industrial plant at sunset' },
        { src: trip4, alt: 'A presentation in the Emerson briefing room' },
      ] },
    ],
  },
  {
    blocks: [
      { t: 'h', n: 4, text: 'Reflection' },
      { t: 'sub', text: 'What it takes to succeed in this field' },
      { t: 'p', text: 'From the interview, I identified four requirements for success in technical leadership.' },
      { t: 'list', ordered: true, boxed: true, items: [
        'Technical credibility: the engineering degree is the foundation of every later role.',
        'Communication and listening: the ability to translate technical work into value.',
        'Deliberate self-development: books, seminars, courses and feedback beyond the curriculum.',
        'Trust and relationships: a network built one kept promise at a time.',
      ] },
      { t: 'sub', text: 'What changed in my thinking' },
      { t: 'p', text: 'Before the interview, I believed that success in engineering was mainly about grades. I finished school with 100%, so I assumed marks would keep carrying me. University has been much harder, and I have sometimes doubted whether I can stand out in this field. The interview changed my view in three ways.' },
    ],
  },
  {
    blocks: [
      { t: 'p', text: 'First, technical knowledge is the entry ticket, not the differentiator. Mr. Mazen\'s most senior conversations contain almost no technical detail, yet he could not have them without his engineering background. This reminded me of something my father says: you can be a businesswoman with an engineering degree, but you cannot be an engineer with a business degree. I do not have to choose now between a technical path and a business path. My degree keeps both open.' },
      { t: 'p', text: 'Second, the skills I thought were talents are trained. I had assumed that confident speakers were born that way. Hearing that a director with twenty years of experience still records himself to check his eye contact showed me that communication is a skill I can practise like any engineering subject.' },
      { t: 'p', text: 'Third, uncertainty is a problem I can solve. Mechatronics touches many disciplines, and I used to see my indecision as a weakness. Mr. Mazen described his own early years as a series of experiences: site work, then design, then sales, until he found his identity. I can treat internships and training in the same way, as experiments that give me evidence about where I fit.' },
    ],
  },
  {
    blocks: [
      { t: 'sub', text: 'Thinking critically about his advice' },
      { t: 'p', text: 'I did not accept everything without question. Mr. Mazen told me not to listen to anyone and to do what makes me happy, yet his main wish for his younger self was to have had more advice and more connections. I resolve this by separating the two stages of a decision: I should listen widely before deciding, but the decision itself must be mine.' },
      { t: 'p', text: 'I also recognise that he built his career at a time with fewer choices and less competition for attention. Today information is free, which means, as he said, "if you are not doing it, somebody else is doing it". The habits he recommends are therefore more necessary now than they were for him.' },
      { t: 'p', text: 'Finally, his view of AI matters for my field. If automation takes over more technical tasks, then judgement, trust and communication are the skills most worth investing in.' },
    ],
  },
  {
    blocks: [
      { t: 'sub', text: 'How this fits my values, personality and skills' },
      { t: 'p', text: 'I value learning and my family, and I share his wish to make my parents proud. Asking him for this interview during the field trip showed me that I can take initiative when it matters. My technical foundation is growing, but listening before speaking and presenting with confidence are the skills I most need to build.' },
      { t: 'img', src: plant, alt: 'A model of an automated plant on display in the Emerson lobby', caption: 'A model of an automated plant on display in the Emerson lobby.' },
    ],
  },
  {
    blocks: [
      { t: 'h', n: 5, text: 'My Action Plan' },
      { t: 'list', ordered: true, boxed: true, items: [
        'Read one book on business or communication every month, starting this semester.',
        'Attend at least two seminars or industry events each semester, inside and outside the university.',
        'Record myself before every class presentation this year and review my eye contact, gestures and pace.',
        'Practise listening: in group projects, hear every opinion before giving mine.',
        'Apply for a summer internship in an industrial or automation company, to test technical work against customer-facing work.',
        'Stay in contact with Mr. Mazen on LinkedIn, send him an update each semester, and speak to two more engineers this academic year.',
      ] },
      { t: 'sub', text: 'My new career goal' },
      { t: 'p', text: 'By the end of my third year, I will complete at least two internships and use that experience to choose the direction I want to specialise in, with communication skills that match my technical ones.' },
    ],
  },
  {
    blocks: [
      { t: 'h', n: 6, text: 'Conclusion' },
      { t: 'p', text: 'This interview gave me more than answers to ten questions. Mr. Mazen offered to stay in touch, which gives me a mentor in the industry I hope to enter, and he pointed me to the resources he trusts: books, podcasts, seminars and presentation courses. I arrived with doubts about whether I could stand out. I left with a plan, a contact and a new career goal.' },
      { t: 'p', text: 'The most important lesson is one he repeated in different words throughout the interview: if someone else has done it, I can do it too, as long as I am willing to do something different.' },
    ],
  },
  { kind: 'back', blocks: [] },
];
