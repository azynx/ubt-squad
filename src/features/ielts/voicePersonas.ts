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
    id: 'sweet', name: 'Mia', emoji: '🌸', voice: 'Leda', adult: false,
    title: ['Мия — нежная и спокойная', 'Мия — нәзік әрі сабырлы'],
    text: [
      'Говорит мягко и тепло, учит английскому с нуля и до свободной речи, хвалит за каждую попытку и аккуратно поправляет. Идеально, если страшно начать говорить.',
      'Жұмсақ әрі жылы сөйлейді, ағылшын тілін нөлден еркін сөйлегенге дейін үйретеді, әр талпынысты мақтап, қатені абайлап түзетеді. Сөйлеуге қорқатындарға таптырмайды.',
    ],
    colors: ['#ff9ac9', '#ffd6e8'],
  },
  {
    id: 'examiner', name: 'Mr. Grant', emoji: '🎓', voice: 'Charon', adult: false,
    title: ['Мистер Грант — строгий экзаменатор', 'Мистер Грант — қатаң емтихан алушы'],
    text: [
      'Ведёт настоящий Speaking: Part 1, 2 и 3 как на экзамене, вежливо и без подсказок. В конце — примерный band и что подтянуть.',
      'Нағыз Speaking өткізеді: емтихандағыдай Part 1, 2 және 3, сыпайы әрі көмексіз. Соңында — шамамен band және не жақсарту керек.',
    ],
    colors: ['#7cb7ff', '#d6e8ff'],
  },
  {
    id: 'savage', name: 'Rex', emoji: '🔥', voice: 'Fenrir', adult: true,
    title: ['Рекс — жёсткий тренер 18+', 'Рекс — қатал жаттықтырушы 18+'],
    text: [
      'Без сюсюканья: громко, дерзко, с матом и жёсткой критикой. Разносит каждую ошибку и заставляет повторить правильно. Только 18+.',
      'Еркелетпейді: қатты, батыл, балағатпен және қатал сынмен. Әр қатені талқандап, дұрыс қайталатады. Тек 18+.',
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
