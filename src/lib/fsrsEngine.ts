/**
 * UBT SQUAD — Adaptive Learning Engine powered by official MIT `ts-fsrs` (FSRS-6).
 * Combines true FSRS spaced repetition with Weakness Hunter & Personal Learning Path
 * across ENT / ҰБТ, IELTS, and Digital SAT.
 */
import { createEmptyCard, FSRS, Rating, State, type Card, type Grade } from 'ts-fsrs';
import type { ExamId } from '../types/edtechCore';

export type FsrsGradeName = 'again' | 'hard' | 'good' | 'easy';

export interface SerializedFsrsCard {
  due: string;
  stability: number;
  difficulty: number;
  scheduled_days: number;
  learning_steps: number;
  reps: number;
  lapses: number;
  state: number;
  last_review?: string;
}

export interface FsrsStudyCard {
  id: string;
  exam: ExamId;
  subjectId: string;
  subjectLabel: string;
  topic: string;
  prompt: string;
  answer: string;
  explanation: string;
  sourceRef?: string;
  targetTab: 'courses' | 'ielts_course' | 'sat_prep' | 'history' | 'math';
  fsrs: SerializedFsrsCard;
  totalAttempts: number;
  correctAttempts: number;
  incorrectAttempts: number;
  avgResponseTimeMs: number;
  lastConfidence: 1 | 2 | 3 | 4 | 5;
  confidentMistakes: number;
  createdAt: string;
  lastReviewedAt?: string;
}

export interface WeaknessTarget {
  key: string;
  exam: ExamId;
  subjectId: string;
  subjectLabel: string;
  topic: string;
  targetTab: FsrsStudyCard['targetTab'];
  cardCount: number;
  dueCount: number;
  accuracy: number; // 0..100
  avgRetention: number; // 0..100
  avgResponseTimeSec: number;
  avgConfidence: number; // 1..5
  lapses: number;
  confidentMistakes: number;
  weaknessScore: number; // higher = more urgent
  severity: 'critical' | 'needs_work' | 'improving' | 'mastered';
  recommendedAction: { kk: string; ru: string; en: string };
}

export interface PersonalLearningPath {
  totalCards: number;
  reviewedCards: number;
  dueTodayCount: number;
  todayQueue: FsrsStudyCard[];
  masteredTopics: WeaknessTarget[];
  weakTopics: WeaknessTarget[];
  priorityTopics: WeaknessTarget[];
  examReadiness: Record<ExamId, { reviewed: number; due: number; estimatedPercent: number; ready: boolean }>;
  overallEstimatedReadiness: number;
}

const scheduler = new FSRS({
  request_retention: 0.9,
  maximum_interval: 365,
  enable_fuzz: false,
  enable_short_term: true,
});

const GRADE_MAP: Record<FsrsGradeName, Grade> = {
  again: Rating.Again,
  hard: Rating.Hard,
  good: Rating.Good,
  easy: Rating.Easy,
};

function toFsrsCard(s: SerializedFsrsCard): Card {
  return {
    due: new Date(s.due),
    stability: Number(s.stability) || 0,
    difficulty: Number(s.difficulty) || 0,
    scheduled_days: Number(s.scheduled_days) || 0,
    learning_steps: Number(s.learning_steps) || 0,
    reps: Number(s.reps) || 0,
    lapses: Number(s.lapses) || 0,
    state: (Number(s.state) || State.New) as State,
    last_review: s.last_review ? new Date(s.last_review) : undefined,
  };
}

function serializeFsrsCard(c: Card): SerializedFsrsCard {
  return {
    due: new Date(c.due).toISOString(),
    stability: Number(c.stability.toFixed(4)),
    difficulty: Number(c.difficulty.toFixed(4)),
    scheduled_days: c.scheduled_days,
    learning_steps: c.learning_steps,
    reps: c.reps,
    lapses: c.lapses,
    state: c.state,
    last_review: c.last_review ? new Date(c.last_review).toISOString() : undefined,
  };
}

export function createFsrsStudyCard(input: {
  id: string;
  exam: ExamId;
  subjectId: string;
  subjectLabel: string;
  topic: string;
  prompt: string;
  answer: string;
  explanation: string;
  sourceRef?: string;
  targetTab?: FsrsStudyCard['targetTab'];
  now?: Date;
}): FsrsStudyCard {
  const now = input.now ?? new Date();
  const empty = createEmptyCard(now);
  const defaultTab: FsrsStudyCard['targetTab'] =
    input.exam === 'ielts' ? 'ielts_course' : input.exam === 'sat' ? 'sat_prep' : 'courses';
  return {
    id: input.id,
    exam: input.exam,
    subjectId: input.subjectId,
    subjectLabel: input.subjectLabel,
    topic: input.topic,
    prompt: input.prompt,
    answer: input.answer,
    explanation: input.explanation,
    sourceRef: input.sourceRef,
    targetTab: input.targetTab ?? defaultTab,
    fsrs: serializeFsrsCard(empty),
    totalAttempts: 0,
    correctAttempts: 0,
    incorrectAttempts: 0,
    avgResponseTimeMs: 0,
    lastConfidence: 3,
    confidentMistakes: 0,
    createdAt: now.toISOString(),
  };
}

export function formatIntervalMs(ms: number, lang: 'kk' | 'ru' | 'en' = 'ru'): string {
  const mins = Math.max(1, Math.round(ms / 60_000));
  if (mins < 60) return lang === 'kk' ? `${mins} мин` : lang === 'en' ? `${mins}m` : `${mins} мин`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return lang === 'kk' ? `${hrs} сағ` : lang === 'en' ? `${hrs}h` : `${hrs} ч`;
  const days = Math.max(1, Math.round(hrs / 24));
  return lang === 'kk' ? `${days} күн` : lang === 'en' ? `${days}d` : `${days} дн`;
}

/** Previews exact FSRS next-review intervals for all 4 ratings before the student clicks. */
export function previewFsrsIntervals(
  card: FsrsStudyCard,
  now = new Date(),
  lang: 'kk' | 'ru' | 'en' = 'ru',
): Record<FsrsGradeName, { dueIso: string; label: string; scheduledDays: number }> {
  const rawCard = toFsrsCard(card.fsrs);
  const out = {} as Record<FsrsGradeName, { dueIso: string; label: string; scheduledDays: number }>;
  for (const name of ['again', 'hard', 'good', 'easy'] as const) {
    const res = scheduler.next(rawCard, now, GRADE_MAP[name]);
    const dueMs = new Date(res.card.due).getTime() - now.getTime();
    out[name] = {
      dueIso: new Date(res.card.due).toISOString(),
      label: formatIntervalMs(Math.max(60_000, dueMs), lang),
      scheduledDays: res.card.scheduled_days,
    };
  }
  return out;
}

/** Applies a real FSRS-6 review and updates response time, accuracy & confidence analytics. */
export function reviewFsrsCard(
  card: FsrsStudyCard,
  grade: FsrsGradeName,
  meta?: { responseTimeMs?: number; confidence?: 1 | 2 | 3 | 4 | 5; now?: Date },
): FsrsStudyCard {
  const now = meta?.now ?? new Date();
  const confidence = meta?.confidence ?? card.lastConfidence ?? 3;
  const responseTimeMs = Math.max(400, Math.min(300_000, Number(meta?.responseTimeMs) || 6000));

  const result = scheduler.next(toFsrsCard(card.fsrs), now, GRADE_MAP[grade]);
  const isCorrect = grade !== 'again';
  const totalAttempts = card.totalAttempts + 1;
  const prevTotalTime = card.avgResponseTimeMs * card.totalAttempts;
  const avgResponseTimeMs = Math.round((prevTotalTime + responseTimeMs) / totalAttempts);
  const confidentMistakes = card.confidentMistakes + (!isCorrect && confidence >= 4 ? 1 : 0);

  return {
    ...card,
    fsrs: serializeFsrsCard(result.card),
    totalAttempts,
    correctAttempts: card.correctAttempts + (isCorrect ? 1 : 0),
    incorrectAttempts: card.incorrectAttempts + (isCorrect ? 0 : 1),
    avgResponseTimeMs,
    lastConfidence: confidence,
    confidentMistakes,
    lastReviewedAt: now.toISOString(),
  };
}

/** Real FSRS retrievability (0..1) at timestamp `now`. */
export function getCardRetention(card: FsrsStudyCard, now = new Date()): number {
  if (card.totalAttempts === 0 || card.fsrs.state === State.New) return 0;
  try {
    const r = scheduler.retrievability(toFsrsCard(card.fsrs), now);
    return Number.isFinite(r) ? Math.max(0, Math.min(1, r)) : 0;
  } catch {
    return 0;
  }
}

export function isCardDue(card: FsrsStudyCard, now = new Date()): boolean {
  return new Date(card.fsrs.due).getTime() <= now.getTime();
}

/**
 * Weakness Hunter (PHASE 8):
 * Aggregates error rate, lapses, FSRS memory decay, slow latency, and confident mistakes
 * to spotlight the highest-ROI topics to fix today.
 */
export function huntWeaknesses(cards: FsrsStudyCard[], now = new Date()): WeaknessTarget[] {
  const groups = new Map<string, FsrsStudyCard[]>();
  for (const c of cards) {
    const key = `${c.exam}::${c.subjectId}::${c.topic}`;
    const list = groups.get(key) ?? [];
    list.push(c);
    groups.set(key, list);
  }

  const targets: WeaknessTarget[] = [];
  for (const [key, list] of groups) {
    const head = list[0];
    const totalAttempts = list.reduce((s, c) => s + c.totalAttempts, 0);
    const correctAttempts = list.reduce((s, c) => s + c.correctAttempts, 0);
    const lapses = list.reduce((s, c) => s + (c.fsrs.lapses || 0), 0);
    const confidentMistakes = list.reduce((s, c) => s + (c.confidentMistakes || 0), 0);
    const dueCount = list.filter((c) => isCardDue(c, now)).length;
    const accuracy = totalAttempts > 0 ? Math.round((correctAttempts / totalAttempts) * 100) : 0;
    const avgRetention = Math.round((list.reduce((s, c) => s + getCardRetention(c, now), 0) / list.length) * 100);
    const avgConfidence = Number((list.reduce((s, c) => s + (c.lastConfidence || 3), 0) / list.length).toFixed(1));
    const reviewed = list.filter((c) => c.totalAttempts > 0);
    const avgResponseTimeSec = reviewed.length
      ? Number((reviewed.reduce((s, c) => s + c.avgResponseTimeMs, 0) / reviewed.length / 1000).toFixed(1))
      : 0;

    // Higher score = weaker & more urgent to study
    const errorPenalty = totalAttempts > 0 ? (100 - accuracy) * 0.55 : 45;
    const retentionPenalty = (100 - avgRetention) * 0.3;
    const lapsePenalty = Math.min(30, lapses * 8 + confidentMistakes * 10);
    const speedPenalty = avgResponseTimeSec > 18 ? 10 : avgResponseTimeSec > 12 ? 5 : 0;
    const confidencePenalty = avgConfidence < 3 ? (3 - avgConfidence) * 7 : 0;
    const weaknessScore = Math.round(errorPenalty + retentionPenalty + lapsePenalty + speedPenalty + confidencePenalty);

    let severity: WeaknessTarget['severity'] = 'improving';
    if (totalAttempts === 0) severity = 'needs_work';
    else if (weaknessScore >= 60 || accuracy < 55 || confidentMistakes > 0) severity = 'critical';
    else if (weaknessScore >= 35 || accuracy < 80) severity = 'needs_work';
    else if (accuracy >= 85 && avgRetention >= 75) severity = 'mastered';

    const recommendedAction =
      severity === 'critical'
        ? {
            kk: `Шұғыл қайталау: «${head.topic}» тақырыбының конспектісін ашып, ${Math.max(1, dueCount)} FSRS карточкасын өт!`,
            ru: `Срочно закрыть пробел: повтори теорию по «${head.topic}» и пройди ${Math.max(1, dueCount)} FSRS-карточек!`,
            en: `Urgent fix: review theory for "${head.topic}" and clear ${Math.max(1, dueCount)} FSRS drill cards.`,
          }
        : severity === 'needs_work'
          ? {
              kk: `Бекіту керек: «${head.topic}» бойынша 5–10 минуттық FSRS жаттығуын орында.`,
              ru: `Закрепи тему «${head.topic}»: короткий 5-минутный прогон FSRS + разбор ошибок.`,
              en: `Reinforce "${head.topic}" with a focused 5-minute FSRS recall session.`,
            }
          : {
              kk: `Жақсы меңгерілді! Келесі интервалда 1 рет қайталап қой.`,
              ru: `Отличное владение! Поддерживай память по графику FSRS.`,
              en: `Strong retention — keep following scheduled FSRS intervals.`,
            };

    targets.push({
      key,
      exam: head.exam,
      subjectId: head.subjectId,
      subjectLabel: head.subjectLabel,
      topic: head.topic,
      targetTab: head.targetTab,
      cardCount: list.length,
      dueCount,
      accuracy,
      avgRetention,
      avgResponseTimeSec,
      avgConfidence,
      lapses,
      confidentMistakes,
      weaknessScore,
      severity,
      recommendedAction,
    });
  }

  targets.sort((a, b) => b.weaknessScore - a.weaknessScore);
  return targets;
}

/**
 * Builds the student's Personal Learning Path answering all 6 diagnostic questions.
 * All readiness figures are strictly derived from real FSRS card data (zero fake charts).
 */
export function buildPersonalLearningPath(cards: FsrsStudyCard[], now = new Date()): PersonalLearningPath {
  const weaknesses = huntWeaknesses(cards, now);
  const dueCards = cards
    .filter((c) => isCardDue(c, now))
    .sort((a, b) => new Date(a.fsrs.due).getTime() - new Date(b.fsrs.due).getTime());

  const examReadiness = {} as PersonalLearningPath['examReadiness'];
  for (const exam of ['ent', 'ielts', 'sat'] as const) {
    const sub = cards.filter((c) => c.exam === exam);
    const reviewed = sub.filter((c) => c.totalAttempts > 0);
    const due = sub.filter((c) => isCardDue(c, now)).length;
    if (reviewed.length === 0) {
      examReadiness[exam] = { reviewed: 0, due, estimatedPercent: 0, ready: false };
    } else {
      const avgAcc = reviewed.reduce((s, c) => s + c.correctAttempts / c.totalAttempts, 0) / reviewed.length;
      const avgRet = reviewed.reduce((s, c) => s + getCardRetention(c, now), 0) / reviewed.length;
      const coverage = Math.min(1, reviewed.length / Math.max(4, sub.length));
      const estimatedPercent = Math.round((avgAcc * 0.55 + avgRet * 0.3 + coverage * 0.15) * 100);
      examReadiness[exam] = {
        reviewed: reviewed.length,
        due,
        estimatedPercent,
        ready: reviewed.length >= 6 && estimatedPercent >= 75,
      };
    }
  }

  const reviewedAll = cards.filter((c) => c.totalAttempts > 0);
  const overallEstimatedReadiness = reviewedAll.length
    ? Math.round(
        (reviewedAll.reduce((s, c) => s + (c.correctAttempts / c.totalAttempts) * 0.6 + getCardRetention(c, now) * 0.4, 0) /
          reviewedAll.length) *
          100,
      )
    : 0;

  return {
    totalCards: cards.length,
    reviewedCards: reviewedAll.length,
    dueTodayCount: dueCards.length,
    todayQueue: dueCards.slice(0, 20),
    masteredTopics: weaknesses.filter((w) => w.severity === 'mastered'),
    weakTopics: weaknesses.filter((w) => w.severity === 'critical' || w.severity === 'needs_work'),
    priorityTopics: weaknesses.slice(0, 5),
    examReadiness,
    overallEstimatedReadiness,
  };
}

const STORAGE_PREFIX = 'ubt_squad_fsrs_v1_';

/** Real high-yield starter deck spanning ENT, IELTS, and SAT (students also add mistakes automatically). */
export function buildStarterFsrsDeck(now = new Date()): FsrsStudyCard[] {
  return [
    createFsrsStudyCard({
      id: 'fsrs-ent-hist-1465',
      exam: 'ent',
      subjectId: 'history',
      subjectLabel: 'Қазақстан тарихы (ҰБТ)',
      topic: 'Қазақ хандығының құрылуы',
      prompt: 'Қазақ хандығы қай жылы, кімдердің басшылығымен және қай өңірде құрылды?',
      answer: '1465–1466 жж., Жәнібек пен Керей сұлтандар, Батыс Жетісу (Шу мен Талас өзендері бойы, Қозыбасы).',
      explanation: 'М. Х. Дулатидің «Тарих-и Рашиди» еңбегі бойынша Қазақ хандығы һижраның 870 жылы (1465–1466 жж.) Моғолстан ханы Есен-Бұға бөлген Шу-Қозыбасы өңірінде құрылды.',
      sourceRef: 'Қазақстан тарихы 6–7 сынып, Атамұра / Мектеп',
      targetTab: 'history',
      now,
    }),
    createFsrsStudyCard({
      id: 'fsrs-ent-phys-kinematics',
      exam: 'ent',
      subjectId: 'physics',
      subjectLabel: 'Физика (ҰБТ)',
      topic: 'Теңүдемелі қозғалыс',
      prompt: 'Теңүдемелі түзусызықты қозғалыстағы орын ауыстырудың уақытсыз формуласы қандай?',
      answer: 'S = (v² − v₀²) / (2a)',
      explanation: 'Уақыт белгісіз болған ҰБТ есептерінде ең жиі қолданылатын формула: v² − v₀² = 2aS. Бастапқы жылдамдық 0 болса, S = v² / (2a).',
      sourceRef: 'Физика 9 сынып, §5–7, Атамұра',
      targetTab: 'courses',
      now,
    }),
    createFsrsStudyCard({
      id: 'fsrs-ent-geo-lithosphere',
      exam: 'ent',
      subjectId: 'geography',
      subjectLabel: 'География (ҰБТ)',
      topic: 'Литосфера және Қазақстан рельефі',
      prompt: 'Қазақстанның ең биік нүктесі мен ең төмен нүктесінің атауы және биіктігі қандай?',
      answer: 'Ең биік — Хан Тәңірі шыңы (6995 м, Тянь-Шань); ең төмен — Қарақия ойысы (−132 м, Маңғыстау).',
      explanation: 'ҰБТ-да жиі кездесетін сұрақ: абсолюттік биіктік айырмасы 6995 − (−132) = 7127 метрді құрайды.',
      sourceRef: 'География 8 сынып, Қазақстанның физикалық географиясы',
      targetTab: 'courses',
      now,
    }),
    createFsrsStudyCard({
      id: 'fsrs-ielts-writing-t2',
      exam: 'ielts',
      subjectId: 'ielts_writing',
      subjectLabel: 'IELTS Writing Task 2',
      topic: 'Band 7+ Cohesion & Concession',
      prompt: 'How do you introduce a balanced concession in IELTS Writing Task 2 without using repetitive "But"?',
      answer: 'Use "While / Although + clause, ..." or "Admittedly, ...; nevertheless, ..." or "Having said that, ...".',
      explanation: 'Band 7+ Grammatical Range & Cohesion rewards subordinate concession clauses ("Although remote work cuts commuting time, it can erode team cohesion.") over short choppy sentences.',
      sourceRef: 'UBT SQUAD IELTS Band 7–8 Writing Guide',
      targetTab: 'ielts_course',
      now,
    }),
    createFsrsStudyCard({
      id: 'fsrs-ielts-reading-tfng',
      exam: 'ielts',
      subjectId: 'ielts_reading',
      subjectLabel: 'IELTS Reading',
      topic: 'False vs Not Given Trap',
      prompt: 'What is the exact difference between FALSE and NOT GIVEN in IELTS Reading?',
      answer: 'FALSE directly contradicts a stated fact in the passage; NOT GIVEN lacks enough information to confirm or deny the claim.',
      explanation: 'Never use outside world knowledge. Locate the keyword in the passage: if you can prove the opposite from the text, choose FALSE; if the comparison/detail is absent, choose NOT GIVEN.',
      sourceRef: 'UBT SQUAD IELTS Reading Strategy',
      targetTab: 'ielts_course',
      now,
    }),
    createFsrsStudyCard({
      id: 'fsrs-ielts-speaking-p2',
      exam: 'ielts',
      subjectId: 'ielts_speaking',
      subjectLabel: 'IELTS Speaking Part 2',
      topic: '2-Minute Story Structure (PPF)',
      prompt: 'How does the PPF (Past–Present–Future) framework prevent running out of ideas during a 2-minute Cue Card?',
      answer: 'Spend 30s setting the Past background, 50s describing the Present details/feelings, and 30s reflecting on the Future impact.',
      explanation: 'PPF naturally forces verb tense variety (Past Simple/Used to → Present Perfect/Simple → Would/Hope to), directly boosting Grammatical Range & Fluency.',
      sourceRef: 'UBT SQUAD IELTS Speaking Studio',
      targetTab: 'ielts_course',
      now,
    }),
    createFsrsStudyCard({
      id: 'fsrs-sat-math-discriminant',
      exam: 'sat',
      subjectId: 'sat_math',
      subjectLabel: 'Digital SAT Math',
      topic: 'Quadratic Discriminant & Vertex',
      prompt: 'For ax² + bx + c = 0, what do b² − 4ac > 0, = 0, and < 0 tell you, and what is the sum of roots?',
      answer: '> 0: two real roots; = 0: one repeated root; < 0: zero real roots. Sum of roots = −b/a; product = c/a.',
      explanation: 'SAT Module 2 loves asking for the sum of solutions or parameter k giving "exactly one real solution" (set b² − 4ac = 0 immediately!).',
      sourceRef: 'UBT SQUAD Digital SAT Algebra & Advanced Math',
      targetTab: 'sat_prep',
      now,
    }),
    createFsrsStudyCard({
      id: 'fsrs-sat-rw-boundaries',
      exam: 'sat',
      subjectId: 'sat_rw',
      subjectLabel: 'Digital SAT Reading & Writing',
      topic: 'Standard English Conventions: Clause Boundaries',
      prompt: 'When can a semicolon (;) or period (.) separate two clauses on the Digital SAT?',
      answer: 'ONLY when BOTH sides are complete independent clauses that can stand alone as full sentences.',
      explanation: 'Beware the comma splice (Independent, Independent = WRONG) and semicolon before a fragment (Independent; Dependent = WRONG).',
      sourceRef: 'UBT SQUAD Digital SAT Conventions Guide',
      targetTab: 'sat_prep',
      now,
    }),
  ];
}

export function loadFsrsDeckLocal(uid: string): FsrsStudyCard[] {
  if (typeof window === 'undefined') return buildStarterFsrsDeck();
  try {
    const raw = localStorage.getItem(`${STORAGE_PREFIX}${uid || 'guest'}`);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    /* ignore corrupted storage */
  }
  const starter = buildStarterFsrsDeck();
  saveFsrsDeckLocal(uid, starter);
  return starter;
}

export function saveFsrsDeckLocal(uid: string, cards: FsrsStudyCard[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(`${STORAGE_PREFIX}${uid || 'guest'}`, JSON.stringify(cards.slice(0, 600)));
  } catch {
    /* quota ignored */
  }
}

/** Upserts any missed ENT, IELTS, or SAT question into the user's FSRS Weakness Hunter deck. */
export function recordMistakeIntoFsrsLocal(
  uid: string,
  item: {
    id: string;
    exam: ExamId;
    subjectId: string;
    subjectLabel: string;
    topic: string;
    prompt: string;
    answer: string;
    explanation: string;
    confidence?: 1 | 2 | 3 | 4 | 5;
    responseTimeMs?: number;
  },
): FsrsStudyCard[] {
  const deck = loadFsrsDeckLocal(uid);
  const idx = deck.findIndex((c) => c.id === item.id);
  const base =
    idx >= 0
      ? deck[idx]
      : createFsrsStudyCard({
          id: item.id,
          exam: item.exam,
          subjectId: item.subjectId,
          subjectLabel: item.subjectLabel,
          topic: item.topic,
          prompt: item.prompt,
          answer: item.answer,
          explanation: item.explanation,
        });
  const reviewed = reviewFsrsCard(base, 'again', {
    confidence: item.confidence ?? 2,
    responseTimeMs: item.responseTimeMs ?? 12_000,
  });
  const next = idx >= 0 ? deck.map((c, i) => (i === idx ? reviewed : c)) : [reviewed, ...deck];
  saveFsrsDeckLocal(uid, next);
  return next;
}
