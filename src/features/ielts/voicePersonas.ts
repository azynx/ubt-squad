/**
 * The three live voice partners of the IELTS course. Shared by the client (cards) and the
 * server (which turns the id into a locked system prompt and voice).
 */

export type PersonaId = 'sweet' | 'examiner' | 'savage';

export interface Persona {
  id: PersonaId;
  name: string;
  emoji: string;
  /** Gemini prebuilt voice. */
  voice: string;
  /** Only for adults who confirmed their age. */
  adult: boolean;
  title: readonly [string, string];
  text: readonly [string, string];
  colors: [string, string];
}

export const PERSONAS: Persona[] = [
  {
    id: 'sweet', name: 'Emma', emoji: '✨', voice: 'Aoede', adult: false,
    title: ['Эмма — британский наставник', 'Эмма — британдық тәлімгер'],
    text: [
      'Выразительный британский акцент, живые эмоции и академический стиль. Бережно исправляет произношение, интонацию и грамматику — с нуля до Band 8.5.',
      'Таза британдық акцент, тірі эмоциялар және академиялық стиль. Айтылымды, интонация мен грамматиканы нөлден Band 8.5-ке дейін жеткізеді.',
    ],
    colors: ['#c8863c', '#f5dca8'],
  },
  {
    id: 'examiner', name: 'Mr. Grant', emoji: '🎓', voice: 'Charon', adult: false,
    title: ['Мистер Грант — экзаменатор IELTS', 'Мистер Грант — IELTS емтихан алушысы'],
    text: [
      'Формат официального IELTS Speaking (Part 1, 2, 3): спокойная подача, живая реакция и честная оценка по 4 критериям Band с разбором интонации.',
      'Ресми IELTS Speaking (Part 1, 2, 3) форматы: байыпты дауыс, шынайы реакция және 4 Band критерийі бойынша нақты баға.',
    ],
    colors: ['#5a9bf6', '#d6e8ff'],
  },
  {
    id: 'savage', name: 'Rex', emoji: '🔥', voice: 'Fenrir', adult: true,
    title: ['Рекс 2.0 — жёсткий коуч 18+', 'Рекс 2.0 — қатал коуч 18+'],
    text: [
      'Без цензуры и скучной теории: дерзкий разбор ошибок, живой казахстанский юмор, прожарка акцента и максимальный темп. Только 18+.',
      'Цензурасыз әрі қызықты формат: қателерді өткір талдау, тірі қазақстандық юмор, акцентті түзету және жылдам темп. Тек 18+.',
    ],
    colors: ['#ff5c3a', '#ffd24a'],
  },
];

export const personaById = (id: unknown) => PERSONAS.find((p) => p.id === id) || null;

/**
 * Daily minutes of live talk by tier. Calls are paid: no free minutes, and the IELTS course
 * alone does not include them. Testers and paid callers are added by the founder.
 */
export const VOICE_MINUTES = { free: 0, tester: 3, paid: 10, founder: 60 } as const;
export type VoiceTier = keyof typeof VOICE_MINUTES;
