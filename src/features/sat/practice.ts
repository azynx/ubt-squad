// Choosing the next question. Pure, so it is testable and the daily set is the same for everyone.
import { domainOf, domainsOf, skillsOf } from './blueprint';
import { RW_BANK } from './data/rw';
import { getQuestion } from './bank';
import { mathId, SEEDS, TEMPLATES } from './math';
import { masteryBySkill, mistakesOf } from './progress';
import { rng } from './rng';
import type { Difficulty, Question, SatProgress, Section, SkillId } from './types';

export interface Wish {
  section?: Section;
  skill?: SkillId;
  difficulty?: Difficulty;
}

export type Random = () => number;

const levelFor = (mastery: number | undefined): Difficulty =>
  mastery === undefined ? 2 : mastery < 0.45 ? 1 : mastery < 0.75 ? 2 : 3;

function weighted<T>(items: T[], weight: (item: T) => number, random: Random): T {
  let left = items.reduce((total, item) => total + weight(item), 0) * random();
  for (const item of items) {
    left -= weight(item);
    if (left <= 0) return item;
  }
  return items[items.length - 1];
}

const lastSeenMap = (progress: SatProgress) => {
  const out = new Map<string, number>();
  for (const attempt of progress.attempts) out.set(attempt.q, attempt.at);
  return out;
};

export function pickNext(progress: SatProgress, wish: Wish, used: ReadonlySet<string>, random: Random = Math.random): Question {
  const mastery = masteryBySkill(progress);
  const seen = lastSeenMap(progress);
  const freshRw = RW_BANK.filter((question) => !seen.has(question.id) && !used.has(question.id));

  let skill = wish.skill;
  if (!skill) {
    let section = wish.section;
    if (!section) section = random() < (freshRw.length ? 0.5 : 0.15) ? 'rw' : 'math';
    let skills = skillsOf(section);
    if (section === 'rw' && freshRw.length) skills = skills.filter((id) => freshRw.some((question) => question.skill === id));
    skill = weighted(skills, (id) => {
      const domain = domainOf(id);
      const level = mastery.get(id)?.level ?? 0.5;
      // Frequent on the test and weak for this student: ask it more.
      return (domain.share / domain.skills.length) * (1.25 - level) ** 2;
    }, random);
  }

  const level = wish.difficulty ?? levelFor(mastery.get(skill)?.level);

  if (domainOf(skill).section === 'rw') {
    const all = RW_BANK.filter((question) => question.skill === skill && (!wish.difficulty || question.difficulty === wish.difficulty));
    const pool = all.filter((question) => !used.has(question.id));
    const ranked = (pool.length ? pool : all).map((question) => ({
      question,
      // Unseen first, then the closest difficulty, then the one seen longest ago.
      key: [seen.has(question.id) ? 1 : 0, seen.has(question.id) ? 0 : Math.abs(question.difficulty - level), seen.get(question.id) ?? random()],
    }));
    ranked.sort((a, b) => a.key[0] - b.key[0] || a.key[1] - b.key[1] || a.key[2] - b.key[2]);
    return ranked[0].question;
  }

  const template = TEMPLATES.find((item) => item.skill === skill && item.level === level)!;
  for (let attempt = 0; attempt < 20; attempt++) {
    const id = mathId(template, Math.floor(random() * SEEDS), random() < 0.25);
    if (!used.has(id) && !seen.has(id)) return getQuestion(id)!;
  }
  return getQuestion(mathId(template, 0, false))!;
}

/** Same skill and difficulty with new numbers or a new text. */
export function similar(progress: SatProgress, question: Question, used: ReadonlySet<string>): Question {
  return pickNext(progress, { skill: question.skill, difficulty: question.difficulty }, new Set([...used, question.id]));
}

export function reviewQueue(progress: SatProgress, now = Date.now(), limit = 10): string[] {
  return mistakesOf(progress).filter((mistake) => mistake.due <= now && getQuestion(mistake.q)).slice(0, limit).map((mistake) => mistake.q);
}

/** Sixteen questions across all eight domains, easy then harder, for a first estimate. */
export function placementSet(progress: SatProgress, random: Random = Math.random): string[] {
  const used = new Set<string>();
  const out: string[] = [];
  for (const section of ['rw', 'math'] as const) {
    for (const domain of domainsOf(section)) {
      const skills = [...domain.skills].sort(() => random() - 0.5);
      ([1, 3] as const).forEach((difficulty, i) => {
        const question = pickNext(progress, { skill: skills[i % skills.length], difficulty }, used, random);
        used.add(question.id);
        out.push(question.id);
      });
    }
  }
  return out;
}

/** Kazakhstan's calendar day (UTC+5). */
export const dailyKey = (now = Date.now()) => new Date(now + 5 * 3_600_000).toISOString().slice(0, 10);

/** Two written and three generated questions: the same five for every student that day. */
export function dailySet(day: string): string[] {
  const random = rng(`sat-daily:${day}`);
  const written = random.shuffle(RW_BANK);
  const first = written[0];
  const second = written.find((question) => domainOf(question.skill).id !== domainOf(first.skill).id)!;
  const math = ([1, 2, 3] as const).map((level) =>
    mathId(random.pick(TEMPLATES.filter((template) => template.level === level)), random.int(0, SEEDS - 1), false));
  return [first.id, math[0], second.id, math[1], math[2]];
}
