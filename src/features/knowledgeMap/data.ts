import { OFFICIAL_SPECIFICATIONS } from '../../curriculum/specifications';
import { SUBJECTS, type SubjectMeta } from '../../data/subjects/meta';
import type { SubjectContent } from '../../data/subjects/types';
import type { TopicAnswers } from '../subjects/progress';

/**
 * The knowledge map model. Every number comes from what the learner did in this browser:
 * answers to test questions (topic tests, section tests, mock ҰБТ) and finished «Пәндер» lessons.
 * Topics are the official ҰБТ 2026 specification topics. Nothing is estimated or invented.
 */
/** Subject accents, the same as the «Пәндер» course maps (kept here so the map chunk stays small). */
export const SUBJECT_ACCENT: Record<SubjectMeta['color'], string> = {
  lime: '#7ac70c', yellow: '#e5a800', pink: '#ce82ff', purple: '#8e6cf0', teal: '#00b8a9',
  orange: '#ff9600', blue: '#1cb0f6', coral: '#ff4b4b', mint: '#2bb673',
};

export type Level = 'strong' | 'mid' | 'weak' | 'started' | 'new';
export const LEVELS: Level[] = ['weak', 'mid', 'strong', 'started', 'new'];

/** Answers needed before a topic is called strong, medium or weak. */
export const MIN_ANSWERS = 3;
export const STRONG_FROM = 80;
export const MID_FROM = 50;

export interface TopicView {
  id: string;
  no: number;
  /** Short name for tiles (first sentence of the official name). */
  name: string;
  /** The full official name from the specification. */
  full: string;
  sectionName: string;
  level: Level;
  right: number;
  total: number;
  /** Share of right answers among the recent ones, 0–100; null without answers. */
  accuracy: number | null;
  lessonsDone: number;
  /** null while the subject's lessons are not loaded. */
  lessonsTotal: number | null;
  lastAt: string | null;
}
export interface SectionView { id: string; no: number; name: string; topics: TopicView[] }
export interface SubjectView {
  meta: SubjectMeta;
  sections: SectionView[];
  topics: TopicView[];
  counts: Record<Level, number>;
}

const clean = (s: string) => s.replace(/\s+/g, ' ').trim();

/**
 * Official topic names are often whole paragraphs. Names up to 90 characters are shown whole;
 * longer ones show their first sentence (not cut at initials like «М.» or «ж.»), at most ~90
 * characters. The topic sheet always shows the full text.
 */
export function shortName(full: string): string {
  if (full.length <= 90) return full.replace(/[.;]$/, '');
  const first = full.match(/^(.{12,}?[^\s.]{2})[.;]\s/)?.[1] ?? full.replace(/[.;]$/, '');
  if (first.length <= 90) return first;
  const cut = first.slice(0, 90);
  return `${cut.slice(0, Math.max(cut.lastIndexOf(' '), 60))}…`;
}

export function levelOf(total: number, accuracy: number | null, lessonsDone: number): Level {
  if (total >= MIN_ANSWERS && accuracy !== null) return accuracy >= STRONG_FROM ? 'strong' : accuracy >= MID_FROM ? 'mid' : 'weak';
  return total > 0 || lessonsDone > 0 ? 'started' : 'new';
}

export interface Evidence {
  answers: Record<string, TopicAnswers>;
  /** Finished lesson blocks, keyed "subject/block". */
  blocks: Record<string, { best: number; at: string }>;
  /** Loaded lesson content per subject (only subjects that were needed). */
  content: Record<string, SubjectContent | undefined>;
}

export function buildSubject(meta: SubjectMeta, ev: Evidence): SubjectView {
  const spec = OFFICIAL_SPECIFICATIONS.find((s) => s.subjectId === meta.id);
  const content = ev.content[meta.id];
  const sections: SectionView[] = (spec?.sections ?? []).map((sec, si) => ({
    id: sec.id,
    no: si + 1,
    name: clean(sec.officialName),
    topics: sec.topics.map((t, ti) => {
      const recent = Array.isArray(ev.answers[t.id]?.recent) ? ev.answers[t.id].recent : [];
      const right = recent.filter((x) => x === 1).length;
      const total = recent.length;
      const accuracy = total ? Math.round((right / total) * 100) : null;
      const blocks = content?.topics[t.id]?.blocks ?? [];
      const done = blocks.map((b) => ev.blocks[`${meta.id}/${b.id}`]).filter(Boolean);
      const times = [ev.answers[t.id]?.at, ...done.map((d) => d.at)].filter((x): x is string => !!x).sort();
      return {
        id: t.id, no: ti + 1, name: shortName(clean(t.officialName)), full: clean(t.officialName), sectionName: clean(sec.officialName),
        level: levelOf(total, accuracy, done.length), right, total, accuracy,
        lessonsDone: done.length, lessonsTotal: content ? blocks.length : null,
        lastAt: times.length ? times[times.length - 1] : null,
      };
    }),
  }));
  const topics = sections.flatMap((s) => s.topics);
  const counts = { strong: 0, mid: 0, weak: 0, started: 0, new: 0 } as Record<Level, number>;
  for (const t of topics) counts[t.level]++;
  return { meta, sections, topics, counts };
}

export const buildAll = (ev: Evidence) => SUBJECTS.map((m) => buildSubject(m, ev));

/** Subjects whose lessons must be loaded to count finished lessons per topic. */
export const subjectsWithLessons = (blocks: Evidence['blocks']) =>
  [...new Set(Object.keys(blocks).map((k) => k.split('/')[0]))].filter((id) => SUBJECTS.some((s) => s.id === id));

export type NextReason = 'weak' | 'mid' | 'started' | 'first';
export interface NextStep { subject: SubjectView; topic: TopicView; reason: NextReason }

/**
 * What to do next: the weakest tested topic, then the shakiest medium one, then the latest
 * started topic (to test it), and with no data the first topic of the first subject.
 */
export function nextStep(subjects: SubjectView[]): NextStep | null {
  const all = subjects.flatMap((subject) => subject.topics.map((topic) => ({ subject, topic })));
  const byAccuracy = (level: Level) => all.filter((x) => x.topic.level === level)
    .sort((a, b) => (a.topic.accuracy ?? 0) - (b.topic.accuracy ?? 0) || b.topic.total - a.topic.total)[0];
  const weak = byAccuracy('weak');
  if (weak) return { ...weak, reason: 'weak' };
  const mid = byAccuracy('mid');
  if (mid) return { ...mid, reason: 'mid' };
  const started = all.filter((x) => x.topic.level === 'started').sort((a, b) => (b.topic.lastAt ?? '').localeCompare(a.topic.lastAt ?? ''))[0];
  if (started) return { ...started, reason: 'started' };
  const first = all.find((x) => x.topic.level === 'new');
  return first ? { ...first, reason: 'first' } : null;
}
