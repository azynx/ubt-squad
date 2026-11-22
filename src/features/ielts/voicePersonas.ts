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
    title: ['Мия — тёплая и поддерживающая', 'Мия — жылы әрі қолдаушы'],
    text: [
      'Милая и нежная наставница: всегда на твоей стороне, никогда не ругает, хвалит за каждую попытку и бережно поправляет. Идеальна, если страшно начать говорить.',
      'Нәзік әрі мейірімді серіктес: әрдайым қолдайды, ешқашан ұрыспайды, әр талпынысыңды мақтап, қатеңді жұмсақ түзетеді. Сөйлеуге қысылатындарға таптырмайды.',
    ],
    colors: ['#ff9ac9', '#ffd6e8'],
  },
  {
    id: 'examiner', name: 'Mr. Grant', emoji: '🎓', voice: 'Charon', adult: false,
    title: ['Мистер Грант — экзаменатор IELTS', 'Мистер Грант — IELTS емтихан алушысы'],
    text: [
      'Спокойный и вежливый сертифицированный экзаменатор без грубости и мата: ведёт Part 1, 2 и 3 как на настоящем Speaking, а в конце даёт честный band и советы.',
      'Сабырлы әрі сыпайы сертификатталған емтихан алушы (дөрекіліксіз, балағатсыз): нағыз Speaking сияқты Part 1, 2, 3 өткізіп, соңында нақты band пен кеңес береді.',
    ],
    colors: ['#7cb7ff', '#d6e8ff'],
  },
  {
    id: 'savage', name: 'Rex', emoji: '🔥', voice: 'Fenrir', adult: true,
    title: ['Рекс — дерзкий тренер 18+', 'Рекс — өткір жаттықтырушы 18+'],
    text: [
      'Живой, смелый и уверенный характер: без сюсюканья, с разным сочным матом на русском, казахском и английском. Подкалывает слабые ответы и мощно мотивирует. Только 18+.',
      'Тірі, батыл әрі өткір мінез: еркелетпейді, орысша, қазақша және ағылшынша жанды сленг-балағатпен әлсіз жауапты сынап, мықты мотивация береді. Тек 18+.',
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
