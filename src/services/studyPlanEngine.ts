import {
  canonicalStudySubject,
  configuration,
  SUBJECT_CATALOG,
  STUDY_CONFIGURATIONS,
  type StudySubject,
  type StudyConfiguration,
} from "../data/study/subjectCatalog";
import type {
  AttemptEvidence,
  StudyProfile,
  TopicInsight,
  SubjectInsight,
  EvidenceStrength,
  StudySessionEvidence,
  StudyPlanDay,
  StudyTask,
  RealMockScore,
} from "../types/study";

const studyDateFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Almaty",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});
export function studyDate(now: Date | string | number = new Date()): string {
  return studyDateFormatter.format(new Date(now));
}
export function evidenceStrength(n: number): EvidenceStrength {
  return n === 0
    ? "no_data"
    : n < 5
      ? "insufficient"
      : n < 15
        ? "preliminary"
        : "stronger";
}
export function selectedStudySubjects(
  profile: StudyProfile,
  catalog = SUBJECT_CATALOG,
  configs = STUDY_CONFIGURATIONS,
): string[] {
  const config = configuration(profile.configurationId, configs);
  return [
    ...new Set([
      ...profile.profileSubjectIds,
      ...(config?.mandatorySubjectIds || []),
    ]),
  ].filter((id) => catalog.some((s) => s.id === id));
}
export function validateStudyProfile(
  value: unknown,
  uid: string,
  catalog: StudySubject[] = SUBJECT_CATALOG,
  configs: StudyConfiguration[] = STUDY_CONFIGURATIONS,
): StudyProfile {
  const p = value as StudyProfile,
    config = configuration(p?.configurationId, configs);
  if (
    !p ||
    p.version !== 1 ||
    p.userId !== uid ||
    !["kk", "ru"].includes(p.language) ||
    !config
  )
    throw new Error("Invalid study profile");
  if (
    !Number.isInteger(p.targetScore) ||
    p.targetScore < 1 ||
    p.targetScore > config.maxScore ||
    !Number.isInteger(p.studyDaysPerWeek) ||
    p.studyDaysPerWeek < 1 ||
    p.studyDaysPerWeek > 7 ||
    !Number.isInteger(p.availableMinutesPerDay) ||
    p.availableMinutesPerDay < 5 ||
    p.availableMinutesPerDay > 240
  )
    throw new Error("Invalid study availability or goal");
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(p.examDate) ||
    !Number.isFinite(Date.parse(p.examDate)) ||
    new Date(p.examDate + "T12:00:00Z").toISOString().slice(0, 10) !==
      p.examDate
  )
    throw new Error("Invalid exam date");
  if (
    !Array.isArray(p.profileSubjectIds) ||
    !config.profilePairs.some(
      (pair) =>
        pair.length === p.profileSubjectIds.length &&
        pair.every((id) => p.profileSubjectIds.includes(id)),
    )
  )
    throw new Error("Invalid profile subjects");
  const ids = selectedStudySubjects(p, catalog, configs);
  if (
    !p.selfAssessedLevels ||
    Object.entries(p.selfAssessedLevels).some(
      ([id, level]) =>
        !ids.includes(id) ||
        !["beginner", "intermediate", "confident"].includes(level),
    )
  )
    throw new Error("Invalid declared level");
  return {
    version: 1,
    userId: uid,
    language: p.language,
    configurationId: p.configurationId,
    targetScore: p.targetScore,
    examDate: p.examDate,
    studyDaysPerWeek: p.studyDaysPerWeek,
    availableMinutesPerDay: p.availableMinutesPerDay,
    profileSubjectIds: [...p.profileSubjectIds],
    selfAssessedLevels: { ...p.selfAssessedLevels },
    updatedAt: Number.isFinite(Date.parse(p.updatedAt))
      ? p.updatedAt
      : new Date().toISOString(),
  };
}

function summarize(
  events: AttemptEvidence[],
  topicId: string,
  topicName: string,
  partial = false,
): TopicInsight {
  const n = events.length,
    correctCount = events.filter((e) => e.correct).length;
  const times = events
    .map((e) => e.responseTimeMs)
    .filter(
      (n): n is number => typeof n === "number" && Number.isFinite(n) && n > 0,
    );
  const mistakes = new Map<string, number>();
  events
    .filter((e) => !e.correct && e.questionId)
    .forEach((e) =>
      mistakes.set(e.questionId!, (mistakes.get(e.questionId!) || 0) + 1),
    );
  const recurringMistakes = [...mistakes.values()].reduce(
    (n, count) => n + Math.max(0, count - 1),
    0,
  );
  const uniqueQuestions = new Set(
    events.map((e) => e.questionId).filter(Boolean),
  ).size;
  const sorted = events
    .filter((e) => Number.isFinite(Date.parse(e.createdAt)))
    .sort((a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt));
  // Comparable windows: at least 5 observed answers on each side. Not a predicted score.
  const recent = sorted.slice(-5),
    previous = sorted.slice(-10, -5);
  const recentTrend =
    !partial &&
    previous.length === 5 &&
    Date.parse(recent[0].createdAt) > Date.parse(previous[4].createdAt)
      ? Math.round(
          ((recent.filter((e) => e.correct).length -
            previous.filter((e) => e.correct).length) /
            5) *
            100,
        )
      : null;
  return {
    topicId,
    topicName,
    attempts: n,
    uniqueQuestions,
    correctCount,
    accuracy: n ? Math.round((correctCount / n) * 100) : null,
    averageResponseTimeMs: times.length
      ? Math.round(times.reduce((a, b) => a + b, 0) / times.length)
      : null,
    evidence: evidenceStrength(n),
    recurringMistakes,
    // A single error, even among many correct answers, cannot trigger this claim.
    needsPractice:
      n >= 5 &&
      uniqueQuestions >= 3 &&
      n - correctCount >= 3 &&
      (correctCount / n < 0.65 || recurringMistakes >= 2),
    recentTrend,
  };
}
export function computeStudyAnalytics(
  uid: string,
  subjectIds: string[],
  events: AttemptEvidence[],
  partial = false,
  catalog = SUBJECT_CATALOG,
): SubjectInsight[] {
  const seen = new Set<string>();
  const valid = events
    .filter(
      (e) =>
        e.userId === uid &&
        typeof e.correct === "boolean" &&
        e.id &&
        !seen.has(e.id) &&
        (seen.add(e.id), true),
    )
    .map((e) => ({
      ...e,
      subjectId:
        canonicalStudySubject(e.subjectId, e.source, catalog) || e.subjectId,
    }));
  return subjectIds.map((subjectId) => {
    const own = valid.filter((e) => e.subjectId === subjectId),
      groups = new Map<string, AttemptEvidence[]>();
    own
      .filter((e) => e.topicId)
      .forEach((e) =>
        groups.set(e.topicId!, [...(groups.get(e.topicId!) || []), e]),
      );
    return {
      ...summarize(own, "", "", partial),
      subjectId,
      questionBankAvailable:
        catalog.find((s) => s.id === subjectId)?.questionBank === true,
      topics: [...groups].map(([id, es]) =>
        summarize(
          es,
          id,
          es.find((e) => e.topicName)?.topicName || id,
          partial,
        ),
      ),
    };
  });
}
function allocate(budget: number, weights: number[]): number[] {
  if (!weights.length || budget <= 0) return weights.map(() => 0);
  const total = weights.reduce((a, b) => a + b, 0),
    raw = weights.map((w) => (budget * w) / total),
    result = raw.map(Math.floor);
  let left = budget - result.reduce((a, b) => a + b, 0);
  const ordered = raw
    .map((n, i) => ({ i, fraction: n - result[i] }))
    .sort((a, b) => b.fraction - a.fraction || a.i - b.i);
  for (const { i } of ordered) {
    if (left-- <= 0) break;
    result[i]++;
  }
  return result;
}
export function buildStudyWeek(
  profile: StudyProfile,
  events: AttemptEvidence[],
  sessions: StudySessionEvidence[] = [],
  now = new Date(),
  partial = false,
  catalog = SUBJECT_CATALOG,
  configs = STUDY_CONFIGURATIONS,
): StudyPlanDay[] {
  const ids = selectedStudySubjects(profile, catalog, configs),
    insights = computeStudyAnalytics(
      profile.userId,
      ids,
      events,
      partial,
      catalog,
    );
  const weak = insights.map(
    (s) =>
      s.topics
        .filter((t) => t.needsPractice)
        .sort(
          (a, b) =>
            b.recurringMistakes - a.recurringMistakes ||
            a.accuracy! - b.accuracy!,
        )[0],
  );
  const daysRemaining = Math.max(
    1,
    Math.ceil(
      (Date.parse(profile.examDate) - Date.parse(studyDate(now))) / 86400000,
    ),
  );
  const goalShare =
    profile.targetScore /
    (configuration(profile.configurationId, configs)?.maxScore || 140);
  // Declared ambition near the exam prioritizes profile subjects; it does not estimate mastery.
  const profileWeight = 1 + goalShare * (daysRemaining <= 30 ? 0.3 : 0.15);
  const baseWeights = ids.map(
    (id) =>
      (profile.selfAssessedLevels[id] === "beginner"
        ? 1.35
        : profile.selfAssessedLevels[id] === "confident"
          ? 0.85
          : 1) * (profile.profileSubjectIds.includes(id) ? profileWeight : 1),
  );
  const selectedDays = new Set(
    Array.from({ length: profile.studyDaysPerWeek }, (_, i) =>
      Math.floor((i * 7) / profile.studyDaysPerWeek),
    ),
  );
  const start = studyDate(now);
  return Array.from({ length: 7 }, (_, offset) => {
    const dateObj = new Date(start + "T12:00:00Z");
    dateObj.setUTCDate(dateObj.getUTCDate() + offset);
    const date = dateObj.toISOString().slice(0, 10);
    const isStudyDay =
      selectedDays.has((dateObj.getUTCDay() + 6) % 7) &&
      date < profile.examDate;
    const budget = isStudyDay ? profile.availableMinutesPerDay : 0;
    const initial = allocate(budget, baseWeights);
    // Reallocate within the existing budget; never silently add study time.
    const priorities = weak
      .map((t, i) => ({ t, i }))
      .filter((item) => item.t)
      .sort(
        (a, b) => b.t.recurringMistakes - a.t.recurringMistakes || a.i - b.i,
      );
    const minutes = [...initial];
    const winner = priorities[0];
    if (winner) {
      let moved = 0;
      for (const i of ids
        .map((_, i) => i)
        .filter((i) => i !== winner.i)
        .sort((a, b) => minutes[b] - minutes[a])) {
        const take = Math.min(
          10 - moved,
          Math.max(0, minutes[i] - Math.min(2, initial[i])),
        );
        minutes[i] -= take;
        minutes[winner.i] += take;
        moved += take;
        if (moved >= 10) break;
      }
    }
    const seen = new Set<string>();
    const today = events.filter(
      (e) =>
        e.userId === profile.userId &&
        typeof e.correct === "boolean" &&
        e.id &&
        !seen.has(e.id) &&
        (seen.add(e.id), true) &&
        Number.isFinite(Date.parse(e.createdAt)) &&
        studyDate(e.createdAt) === date,
    );
    const tasks: StudyTask[] = ids
      .map((subjectId, i) => {
        const answers = today.filter(
          (e) =>
            canonicalStudySubject(e.subjectId, e.source, catalog) === subjectId,
        );
        const measured =
          answers.reduce(
            (sum, e) =>
              sum +
              (Number.isFinite(e.responseTimeMs) && e.responseTimeMs! > 0
                ? e.responseTimeMs!
                : 0),
            0,
          ) / 60000;
        const sessionIds = new Set<string>();
        const logged = sessions
          .filter(
            (s) =>
              s.userId === profile.userId &&
              s.subjectId === subjectId &&
              s.id &&
              !sessionIds.has(s.id) &&
              (sessionIds.add(s.id), true) &&
              Number.isFinite(Date.parse(s.timestamp)) &&
              studyDate(s.timestamp) === date &&
              Number.isFinite(s.durationMinutes) &&
              s.durationMinutes > 0,
          )
          .reduce((n, s) => n + s.durationMinutes, 0);
        const extra = Math.max(0, minutes[i] - initial[i]),
          topic = extra > 0 ? weak[i] : undefined;
        const source: StudyTask["source"] = topic
          ? "evidence"
          : profile.selfAssessedLevels[subjectId]
            ? "declared_level"
            : "initial";
        return {
          subjectId,
          ...(topic
            ? { topicId: topic.topicId, topicName: topic.topicName }
            : {}),
          questionTarget: catalog.find((s) => s.id === subjectId)?.questionBank
            ? Math.floor(minutes[i] / 2)
            : 0,
          questionsCompleted: answers.length,
          studyMinutesTarget: minutes[i],
          studyMinutesCompleted: Math.floor(Math.max(measured, logged)),
          source,
          evidenceAttempts: topic?.attempts || 0,
          additionalMinutes: extra,
          reason: topic
            ? {
                kk: `${topic.topicName}: ${topic.attempts} жауапта ${topic.attempts - topic.correctCount} қате болды. Сондықтан қосымша ${extra} минут берілді.`,
                ru: `${topic.topicName}: ${topic.attempts - topic.correctCount} ошибок в ${topic.attempts} ответах. Поэтому выделено ещё ${extra} минут.`,
              }
            : source === "declared_level"
              ? {
                  kk: "Өзің көрсеткен деңгей мен қолжетімді уақытқа негізделген.",
                  ru: "Основано на указанном тобой уровне и доступном времени.",
                }
              : {
                  kk: "Таңдалған пәндер, мақсат және емтиханға дейінгі уақытқа негізделген бастапқы үлес.",
                  ru: "Начальное распределение по выбранным предметам, цели и времени до экзамена.",
                },
        };
      })
      .filter((task) => task.studyMinutesTarget > 0);
    return {
      date,
      kind: tasks.some((t) => t.source === "evidence") ? "adapted" : "initial",
      tasks,
      totalMinutes: tasks.reduce((n, t) => n + t.studyMinutesTarget, 0),
      isStudyDay,
    };
  });
}
export function relevantMockScores(
  scores: RealMockScore[],
  subjectIds: string[],
): RealMockScore[] {
  return scores
    .filter(
      (s) =>
        Number.isFinite(s.score) &&
        Number.isFinite(s.maxScore) &&
        s.maxScore > 0 &&
        s.score >= 0 &&
        s.score <= s.maxScore &&
        s.subjectIds.length === subjectIds.length &&
        subjectIds.every((id) => s.subjectIds.includes(id)),
    )
    .sort((a, b) => Date.parse(b.completedAt) - Date.parse(a.completedAt));
}
