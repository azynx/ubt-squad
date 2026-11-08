import type { SubjectQuestion } from '../types';
import { Bank, pick, rng } from '../russian_lang/kit';
import { CHARACTERS, GENRES, WORKS } from './data';
import { FACTS } from './facts';

// Builds the question bank of one topic from the checked tables in data.ts and facts.ts.
// Distractors come from the whole table, so they are always real authors, works and characters.

const authors = [...new Set(WORKS.map((w) => w[2]).filter(Boolean))];
const titles = WORKS.map((w) => w[1]);
const years = [...new Set(WORKS.map((w) => w[4]).filter(Boolean))];
const workOf = new Map(WORKS.map((w) => [w[1], w] as const));

if (new Set(titles).size !== titles.length) throw new Error('russian_literature: duplicate work title');
if (new Set(CHARACTERS.map((c) => c[0])).size !== CHARACTERS.length) throw new Error('russian_literature: duplicate character');
for (const [c, w] of CHARACTERS) if (!workOf.has(w)) throw new Error(`russian_literature: unknown work for ${c}`);

const related = (a: string, b: string) => a === b || a.includes(b) || b.includes(a);
const by = (author: string) => (author ? ` (${author})` : '');

export function topicQuestions(topic: string, extra?: (b: Bank) => void): SubjectQuestion[] {
  const b = new Bank(`rlit_t${topic}`, `russian_literature@2026/topic/${topic}`);
  const r = rng(Number(topic) * 7907);
  const works = WORKS.filter((w) => w[0] === topic);

  for (const [, title, author, genre, year] of works) {
    if (author) {
      for (let k = 0; k < 7; k++) {
        b.add(`Кто автор произведения ${title}?`, [author, ...pick(r, authors, 3, (a) => a === author)],
          `${title} написал(а) ${author}.`, 'easy');
      }
      for (let k = 0; k < 4; k++) {
        const wrong = pick(r, WORKS, 3, (w) => w[2] === author || !w[2]).map((w) => w[1]);
        b.add(`Какое произведение написал(а) ${author}?`, [title, ...wrong], `${title} — произведение ${author}.`, 'easy');
      }
    }
    if (genre) {
      for (let k = 0; k < 2; k++) {
        b.add(`К какому жанру относится произведение ${title}${by(author)}?`, [genre, ...pick(r, GENRES, 3, (g) => related(g, genre))],
          `${title}${by(author)} — ${genre}.`, 'medium');
      }
    }
    if (year) {
      for (let k = 0; k < 2; k++) {
        b.add(`К какому году относится создание произведения ${title}${by(author)}?`, [year, ...pick(r, years, 3, (y) => y === year)],
          `${title}${by(author)} — ${year} год.`, 'hard');
      }
    }

    const chars = CHARACTERS.filter((c) => c[1] === title).map((c) => c[0]);
    const otherChars = CHARACTERS.filter((c) => c[1] !== title).map((c) => c[0]);
    for (const c of chars) {
      for (let k = 0; k < 6; k++) {
        b.add(`В каком произведении действует персонаж: ${c}?`, [title, ...pick(r, titles, 3, (t) => t === title)],
          `${c} — персонаж произведения ${title}${by(author)}.`, 'easy');
      }
      for (let k = 0; k < 3; k++) {
        b.add(`Кто из персонажей — герой произведения ${title}?`, [c, ...pick(r, otherChars, 3)],
          `${c} — персонаж произведения ${title}.`, 'easy');
      }
      if (author) {
        for (let k = 0; k < 2; k++) {
          b.add(`Кто из писателей создал образ: ${c}?`, [author, ...pick(r, authors, 3, (a) => a === author)],
            `${c} — герой произведения ${title}, автор — ${author}.`, 'medium');
        }
      }
    }
    if (chars.length >= 2) {
      for (let k = 0; k < 4; k++) {
        const right = pick(r, chars, Math.min(chars.length, 2 + (k % 2)));
        b.addMulti(`Укажите героев произведения ${title}.`, right, pick(r, otherChars, 5 - right.length),
          `Герои произведения ${title}: ${chars.join(', ')}.`, 'hard');
      }
    }
  }

  const topicAuthors = [...new Set(works.map((w) => w[2]).filter(Boolean))];
  for (const a of topicAuthors) {
    const mine = WORKS.filter((w) => w[2] === a).map((w) => w[1]);
    if (mine.length < 2) continue;
    for (let k = 0; k < 4; k++) {
      const right = pick(r, mine, Math.min(mine.length, 2 + (k % 2)));
      const wrong = pick(r, WORKS, 5 - right.length, (w) => w[2] === a || !w[2]).map((w) => w[1]);
      b.addMulti(`Укажите произведения, автор которых — ${a}.`, right, wrong, `${a}: ${mine.join(', ')}.`, 'hard');
    }
  }

  for (const [t, q, ok, ...wrong] of FACTS) if (t === topic) b.add(q, [ok, ...wrong], `Правильный ответ: ${ok}.`, 'medium');
  extra?.(b);
  return b.out;
}
