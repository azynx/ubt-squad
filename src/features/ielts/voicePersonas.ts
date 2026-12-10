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
    id: 'sweet', name: 'Mia', emoji: '🌸', voice: 'Zephyr', adult: false,
    title: ['Мия — живая аниме-наставница', 'Мия — жарқын аниме-тәлімгер'],
    text: [
      'Яркий женский голос с аниме-характером: поддерживает, радуется твоим победам, разбирает произношение и весело «ставит на место», если начнёшь к ней подкатывать.',
      'Жарқын әйел дауысы және аниме-мінез: қолдайды, жетістігіңе қуанады, айтылымды түзетеді — ал егер подкат жасасаң, қызық әрі өткір жауап қайтарады.',
    ],
    colors: ['#ff9ac9', '#ffd6e8'],
  },
  {
    id: 'examiner', name: 'Mr. Grant', emoji: '🎓', voice: 'Charon', adult: false,
    title: ['Мистер Грант — экзаменатор IELTS', 'Мистер Грант — IELTS емтихан алушысы'],
    text: [
      'Уверенный мужской голос, официальный IELTS Speaking (Part 1, 2, 3) с лёгкой живой теплотой и честной оценкой Band, интонации и ударений — строго без мата.',
      'Сенімді ер дауысы, нағыз IELTS Speaking (Part 1, 2, 3), жеңіл адами жылулық пен Band, интонация және екпінді нақты бағалау — балағатсыз.',
    ],
    colors: ['#7cb7ff', '#d6e8ff'],
  },
  {
    id: 'savage', name: 'Rex', emoji: '🔥', voice: 'Fenrir', adult: true,
    title: ['Рекс 2.0 — дерзкий тренер 18+', 'Рекс 2.0 — өткір жаттықтырушы 18+'],
    text: [
      'Максимально живой, остроумный и непредсказуемый: казахский и русский интернет-юмор, сарказм, сочный мат по делу, разбор интонации/ударений и мем-звуки. Только 18+.',
      'Барынша тірі, өткір әрі күтпеген мінез: қазақша-орысша мемдер, сарказм, орынды сленг-балағат, интонация мен екпінді тексеру және мем-дыбыстар. Тек 18+.',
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
