// Placement test: 20 questions from A1 to C2, asked from easy to hard. The
// player stops early after a run of misses, so a beginner is never dragged
// through C2 questions.
import type { DiagQuestion } from '../types';

const PASSAGE =
  'In the 1950s, the city of Curitiba in Brazil faced the same problem as many growing cities: more cars than its streets could carry. Instead of building wider roads, its planners gave buses their own lanes and designed stations where passengers pay before boarding. Although the system cost far less than an underground railway, it now carries a similar number of passengers. Critics, however, point out that the buses are overcrowded at peak times.';

const TFNG = ['TRUE', 'FALSE', 'NOT GIVEN'];
const CHOOSE: DiagQuestion['prompt'] = ['Выбери верный вариант', 'Дұрыс нұсқаны таңда'];
const LISTEN: DiagQuestion['prompt'] = ['Прослушай запись и ответь', 'Жазбаны тыңдап, жауап бер'];
const READ: DiagQuestion['prompt'] = ['Прочитай текст и оцени утверждение', 'Мәтінді оқып, тұжырымды бағала'];

const QUESTIONS: DiagQuestion[] = [
  // grammar
  { id: 'd-g1', area: 'grammar', level: 1, prompt: CHOOSE, en: 'She ___ a student.', options: ['am', 'is', 'are', 'be'], answer: 1 },
  { id: 'd-g2', area: 'grammar', level: 2, prompt: CHOOSE, en: 'Yesterday I ___ to the cinema.', options: ['go', 'went', 'gone', 'going'], answer: 1 },
  { id: 'd-g3', area: 'grammar', level: 3, prompt: CHOOSE, en: 'I ___ here since 2020.', options: ['live', 'am living', 'have lived', 'lived'], answer: 2 },
  { id: 'd-g4', area: 'grammar', level: 4, prompt: CHOOSE, en: 'If I ___ more time, I would travel more.', options: ['have', 'had', 'would have', 'will have'], answer: 1 },
  { id: 'd-g5', area: 'grammar', level: 5, prompt: CHOOSE, en: 'Not only ___ late, but he also forgot the documents.', options: ['he was', 'was he', 'he is', 'did he'], answer: 1 },
  { id: 'd-g6', area: 'grammar', level: 6, prompt: CHOOSE, en: 'Had the committee acted sooner, the crisis ___.', options: ['would be averted', 'might have been averted', 'will be averted', 'was averted'], answer: 1 },
  // vocabulary
  { id: 'd-v1', area: 'vocab', level: 2, prompt: ['Какое слово противоположно по смыслу?', 'Қай сөздің мағынасы қарама-қарсы?'], en: 'expensive', options: ['cheap', 'tall', 'late', 'heavy'], answer: 0 },
  { id: 'd-v2', area: 'vocab', level: 3, prompt: CHOOSE, en: 'She ___ an important decision yesterday.', options: ['did', 'made', 'gave', 'put'], answer: 1 },
  { id: 'd-v3', area: 'vocab', level: 4, prompt: CHOOSE, en: 'The new law had a significant ___ on small businesses.', options: ['affect', 'impact', 'reason', 'cause'], answer: 1 },
  { id: 'd-v4', area: 'vocab', level: 5, prompt: CHOOSE, en: 'The findings ___ the theory that sleep improves memory.', options: ['lend support to', 'make support for', 'do support of', 'take support on'], answer: 0 },
  { id: 'd-v5', area: 'vocab', level: 6, prompt: CHOOSE, en: "The minister's reply was deliberately ___: it could be read in two ways.", options: ['abundant', 'arbitrary', 'ambiguous', 'adjacent'], answer: 2 },
  // reading
  { id: 'd-r1', area: 'reading', level: 3, prompt: READ, passage: PASSAGE, en: 'Curitiba solved its traffic problem by widening its roads.', options: TFNG, answer: 1 },
  { id: 'd-r2', area: 'reading', level: 4, prompt: READ, passage: PASSAGE, en: 'The bus system was cheaper to build than an underground railway.', options: TFNG, answer: 0 },
  { id: 'd-r3', area: 'reading', level: 4, prompt: READ, passage: PASSAGE, en: 'Most residents of Curitiba prefer buses to cars.', options: TFNG, answer: 2 },
  {
    id: 'd-r4', area: 'reading', level: 5, passage: PASSAGE,
    prompt: ['Прочитай текст и ответь на вопрос', 'Мәтінді оқып, сұраққа жауап бер'],
    en: "What is the writer's attitude to the bus system?",
    options: [
      'Entirely critical',
      'Largely positive, while acknowledging a weakness',
      'Enthusiastic without reservation',
      'It is impossible to say',
    ],
    answer: 1,
  },
  // listening
  {
    id: 'd-l1', area: 'listening', level: 2, prompt: LISTEN,
    audio: 'Hello. My name is Anna. I am twenty-three years old, and I work in a hospital.',
    en: 'Where does Anna work?', options: ['In a school', 'In a hospital', 'In a shop', 'In a bank'], answer: 1,
  },
  {
    id: 'd-l2', area: 'listening', level: 3, prompt: LISTEN,
    audio: 'The train to Manchester was due to leave at nine fifteen, but because of bad weather it will now depart at nine fifty, from platform four.',
    en: 'What time will the train leave?', options: ['9:15', '9:50', '4:00', '9:05'], answer: 1,
  },
  {
    id: 'd-l3', area: 'listening', level: 4, prompt: LISTEN,
    audio: 'We considered holding the conference in the main hall. However, it only seats two hundred people, so in the end we booked the sports centre, even though it is further from the station.',
    en: 'Where will the conference take place?', options: ['In the main hall', 'In the sports centre', 'At the station'], answer: 1,
  },
  // writing
  {
    id: 'd-w1', area: 'writing', level: 4,
    prompt: ['Какое предложение лучше всего подходит как тезис эссе?', 'Қай сөйлем эссе тезисі ретінде ең қолайлы?'],
    en: 'Some people think public transport should be free. To what extent do you agree?',
    options: [
      'Public transport is a very popular topic nowadays.',
      'I largely agree, because free transport would reduce both traffic and pollution.',
      'There are many advantages and disadvantages of this.',
    ],
    answer: 1,
  },
  {
    id: 'd-w2', area: 'writing', level: 5, prompt: ['Выбери связку', 'Дәнекер сөзді таңда'],
    en: 'Electric cars produce no exhaust fumes. ___, the electricity they use is often generated by burning coal.',
    options: ['Moreover', 'Nevertheless', 'Therefore', 'For instance'], answer: 1,
  },
];

/** Easy to hard; questions about the same text stay together. */
export const DIAG_QUESTIONS: DiagQuestion[] = QUESTIONS
  .map((question, index) => ({ question, index }))
  .sort((a, b) => a.question.level - b.question.level || a.index - b.index)
  .map((entry) => entry.question);

/** This many misses in a row end the test early. */
export const DIAG_STOP_AFTER_MISSES = 5;
