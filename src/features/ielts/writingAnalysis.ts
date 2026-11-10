// Instant, deterministic checks of a Writing answer. They run in the browser
// and never claim a band: bands come only from the AI examiner.
import type { Bi } from './types';

export interface WritingCheck {
  ok: boolean;
  label: Bi;
  detail?: Bi;
}

export interface WritingStats {
  words: number;
  paragraphs: number;
  sentences: number;
  avgSentence: number;
  /** Share of distinct words among words of 4+ letters. */
  variety: number;
  linkers: string[];
  repeated: Array<{ word: string; count: number }>;
  checks: WritingCheck[];
}

const LINKERS = [
  'however', 'moreover', 'furthermore', 'in addition', 'therefore', 'as a result', 'consequently', 'for example',
  'for instance', 'on the other hand', 'on the one hand', 'although', 'whereas', 'while', 'despite', 'in contrast',
  'by contrast', 'nevertheless', 'in conclusion', 'to sum up', 'overall', 'firstly', 'secondly', 'finally', 'because',
  'such as', 'in my opinion', 'in my view',
];

const COMPLEX = ['although', 'because', 'which', 'who', 'whose', 'if', 'unless', 'whereas', 'while', 'despite', 'since', 'so that', 'when'];
const INFORMAL = ['kids', 'stuff', 'gonna', 'wanna', 'a lot of', 'lots of', 'really', 'nowadays everyone', 'etc'];
const STOP = new Set(
  'the a an and or but of to in on at for with by from as is are was were be been being have has had do does did will would can could should may might must this that these those it its they them their there here which who whom whose what when where why how not no more most less very also than then into over about between through during many much some any all each other such only own same so too can people one two'.split(' '),
);

export const countWords = (text: string) => (text.trim().match(/[A-Za-z0-9’'-]+/g) || []).length;

const has = (text: string, phrase: string) => new RegExp(`\\b${phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(text);

/** Does the question ask for the writer's own view? Problem-and-solution questions do not. */
export const asksForOpinion = (prompt: string) => /\b(agree|opinion|outweigh|positive or negative|do you think)\b/i.test(prompt);

/**
 * `prompt` is the task wording: its own words (the topic) are expected to
 * repeat and are not reported as repetition.
 */
export function analyseWriting(text: string, task: 1 | 2, minWords: number, prompt = ''): WritingStats {
  const clean = text.replace(/\r/g, '').trim();
  const words = countWords(clean);
  const paragraphs = clean ? clean.split(/\n\s*\n|\n/).filter((p) => p.trim().length > 0).length : 0;
  const sentenceList = clean.split(/[.!?]+(?:\s+|$)/).filter((s) => s.trim().length > 0);
  const sentences = sentenceList.length;
  const avgSentence = sentences ? Math.round((words / sentences) * 10) / 10 : 0;
  const tokens = (clean.toLowerCase().match(/[a-z’'-]+/g) || []).map((w) => w.replace(/’/g, "'"));
  const content = tokens.filter((w) => w.length >= 4 && !STOP.has(w));
  const variety = content.length ? new Set(content).size / content.length : 0;

  const counts = new Map<string, number>();
  for (const word of content) counts.set(word, (counts.get(word) || 0) + 1);
  const topic = new Set((prompt.toLowerCase().match(/[a-z]+/g) || []).flatMap((word) => [word, word.replace(/s$/, ''), `${word}s`]));
  const limit = Math.max(5, Math.round(words / 45));
  const repeated = [...counts.entries()]
    .filter(([word, count]) => count >= limit && !topic.has(word))
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([word, count]) => ({ word, count }));

  const linkers = LINKERS.filter((phrase) => has(clean, phrase));
  const complex = COMPLEX.filter((phrase) => has(clean, phrase)).length;
  const contractions = clean.match(/\b[A-Za-z]+(?:n['’]t|['’](?:re|ve|ll|m|d))\b/g) || [];
  const informal = INFORMAL.filter((phrase) => has(clean, phrase));
  const opinion = /\b(i think|i believe|in my opinion|in my view|i agree|i disagree|i am convinced)\b/i.test(clean);

  const checks: WritingCheck[] = [];
  checks.push({
    ok: words >= minWords,
    label: [`Объём: ${words} из ${minWords} слов`, `Көлемі: ${words} / ${minWords} сөз`],
    detail: words >= minWords
      ? ['Минимум выполнен.', 'Ең аз көлем орындалды.']
      : [`Не хватает слов: ${minWords - words}. Короткий ответ не раскрывает идеи.`, `Жетпейтін сөз: ${minWords - words}. Қысқа жауап идеяларды ашпайды.`],
  });
  checks.push({
    ok: paragraphs >= 4,
    label: [`Абзацев: ${paragraphs}`, `Абзац саны: ${paragraphs}`],
    detail: paragraphs >= 4
      ? ['Структура из четырёх и более абзацев.', 'Төрт және одан көп абзацтан тұратын құрылым.']
      : ['Нужно минимум четыре абзаца, разделённых пустой строкой.', 'Бос жолмен бөлінген кемінде төрт абзац керек.'],
  });

  if (task === 1) {
    checks.push({
      ok: /\boverall\b/i.test(clean),
      label: ['Overview', 'Overview'],
      detail: /\boverall\b/i.test(clean)
        ? ['Обзорный абзац найден.', 'Шолу абзацы табылды.']
        : ['Не вижу абзаца с «Overall, …». Без него Task Achievement не выше 5.', '«Overall, …» деп басталатын абзац көрінбейді. Онсыз Task Achievement 5-тен аспайды.'],
    });
    checks.push({
      ok: !opinion,
      label: ['Без личного мнения', 'Жеке пікірсіз'],
      detail: opinion
        ? ['В Task 1 мнение не нужно: убери «I think / in my opinion».', 'Task 1-де пікір қажет емес: «I think / in my opinion» тіркестерін алып таста.']
        : ['Только данные — так и нужно.', 'Тек деректер — дәл осылай болуы керек.'],
    });
    const figures = (clean.match(/\d+(?:\.\d+)?%?/g) || []).length;
    checks.push({
      ok: figures >= 5,
      label: [`Цифр в тексте: ${figures}`, `Мәтіндегі сандар: ${figures}`],
      detail: figures >= 5
        ? ['Данные подкреплены цифрами.', 'Деректер сандармен дәлелденген.']
        : ['Добавь ключевые значения из графика.', 'Графиктегі негізгі мәндерді қос.'],
    });
  } else {
    if (!prompt || asksForOpinion(prompt)) {
      checks.push({
        ok: opinion,
        label: ['Позиция автора', 'Автор ұстанымы'],
        detail: opinion
          ? ['Мнение выражено явно.', 'Пікір анық айтылған.']
          : ['Не вижу явной позиции: добавь тезис с «I believe / I agree».', 'Анық ұстаным көрінбейді: «I believe / I agree» тіркесімен тезис қос.'],
      });
    }
    const conclusion = /\b(in conclusion|to sum up|to conclude|overall|on balance)\b/i.test(clean);
    checks.push({
      ok: conclusion,
      label: ['Заключение', 'Қорытынды'],
      detail: conclusion
        ? ['Заключение есть.', 'Қорытынды бар.']
        : ['Добавь заключение: «In conclusion, …».', 'Қорытынды қос: «In conclusion, …».'],
    });
  }

  const linkerOk = linkers.length >= 4 && linkers.length <= Math.max(10, Math.round(sentences * 0.7));
  checks.push({
    ok: linkerOk,
    label: [`Слова-связки: ${linkers.length}`, `Дәнекер сөздер: ${linkers.length}`],
    detail: linkers.length < 4
      ? ['Мало связок: текст читается как список предложений.', 'Дәнекер аз: мәтін сөйлемдер тізімі сияқты оқылады.']
      : linkerOk
        ? [`Найдены: ${linkers.slice(0, 6).join(', ')}.`, `Табылғандары: ${linkers.slice(0, 6).join(', ')}.`]
        : ['Связок слишком много: это выглядит механически. Замени часть на this / such / синонимы.', 'Дәнекер тым көп: бұл механикалық көрінеді. Бір бөлігін this / such / синонимдермен ауыстыр.'],
  });
  // A short data report needs fewer kinds of subordinate clause than an essay.
  const complexNeeded = task === 1 ? 2 : 4;
  checks.push({
    ok: complex >= complexNeeded,
    label: [`Видов сложных конструкций: ${complex}`, `Күрделі құрылым түрлері: ${complex}`],
    detail: complex >= complexNeeded
      ? ['Есть придаточные разных типов.', 'Әртүрлі бағыныңқы сөйлемдер бар.']
      : ['Добавь предложения с although, which, if, because.', 'although, which, if, because сөздері бар сөйлемдер қос.'],
  });
  checks.push({
    ok: avgSentence >= 12 && avgSentence <= 26,
    label: [`Слов в предложении в среднем: ${avgSentence}`, `Сөйлемдегі орташа сөз саны: ${avgSentence}`],
    detail: avgSentence < 12
      ? ['Предложения короткие: объединяй их придаточными.', 'Сөйлемдер қысқа: оларды бағыныңқылармен біріктір.']
      : avgSentence > 26
        ? ['Предложения слишком длинные: в них легко ошибиться.', 'Сөйлемдер тым ұзын: оларда қателесу оңай.']
        : ['Хороший баланс.', 'Жақсы теңгерім.'],
  });
  checks.push({
    ok: contractions.length === 0 && informal.length === 0,
    label: ['Формальный стиль', 'Ресми стиль'],
    detail: contractions.length || informal.length
      ? [`Убери разговорное: ${[...new Set([...contractions, ...informal])].slice(0, 6).join(', ')}.`, `Ауызекі сөздерді алып таста: ${[...new Set([...contractions, ...informal])].slice(0, 6).join(', ')}.`]
      : ['Сокращений и разговорных слов нет.', 'Қысқартулар мен ауызекі сөздер жоқ.'],
  });
  checks.push({
    ok: repeated.length === 0,
    label: ['Повторы слов', 'Сөз қайталаулары'],
    detail: repeated.length
      ? [`Часто повторяются: ${repeated.map((r) => `${r.word} ×${r.count}`).join(', ')}. Подбери синонимы.`, `Жиі қайталанады: ${repeated.map((r) => `${r.word} ×${r.count}`).join(', ')}. Синонимдер тап.`]
      : ['Заметных повторов нет.', 'Көзге түсетін қайталаулар жоқ.'],
  });

  return { words, paragraphs, sentences, avgSentence, variety, linkers, repeated, checks };
}
