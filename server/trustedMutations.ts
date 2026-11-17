import type { UserStoryProgress } from '../src/types/story';
import {buildStudyWeek,validateStudyProfile} from '../src/services/studyPlanEngine';
import {adaptStudyEvidence,isoTimestamp} from '../src/services/studyEvidenceAdapter';
import { CHRONICLE_COURSE, CHRONICLE_ID } from '../src/data/story/chronicle/courseDefinition';
import { ENGLISH_COURSE, ENGLISH_ID } from '../src/data/story/english/courseDefinition';
import { englishEvidence } from '../src/utils/englishStory';
import { evaluateChronicle } from '../src/utils/chronicle';
import { bridgeSolved } from '../src/utils/fallingBridge';
import { momentumSolved } from '../src/utils/momentum';
import { energySolved } from '../src/utils/energyCore';
import type { Express, RequestHandler } from 'express';
import { createHash } from 'node:crypto';
import { FieldValue } from 'firebase-admin/firestore';
import { serverDb } from './firebaseServer';
import { clanRewardHook } from './clans';
import { AuthenticatedRequest } from './apiAuth';
import { ALL_COMBINED_STARTER_QUESTIONS } from '../src/data/questionBank';
import { HISTORY_DRILL_QUESTIONS } from '../src/data/questionBank/historyDrill/all';
import { historyQuestions } from '../src/data/historyQuestions';
import { mathQuestions } from '../src/data/mathQuestions';
import { getCourseQuestions } from '../src/utils/courseQuestionExtractor';
import { SEASON_1_MECHANICS } from '../src/data/story/physicsProjectZero/season1Mechanics';
import { removeUndefined } from '../src/utils/firestorePayload';
import { isPublicPublishedQuestion } from '../src/utils/questionPublication';
import { normalizeLegacyQuestion } from '../src/types/canonicalQuestion';

const hash = (value: string) => createHash('sha256').update(value).digest('hex');
const day = (offsetDays = 0) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Almaty' }).format(new Date(Date.now() + offsetDays * 86_400_000));

/**
 * Day streak (the flame): any rewarded study on a new Almaty day extends it if the last study day
 * was yesterday, otherwise it starts again at 1. Returns only the fields that change.
 */
export function streakFields(user: Record<string, unknown>): Record<string, unknown> {
  const today = day();
  const last = typeof user.lastStudyDate === 'string' ? user.lastStudyDate : '';
  if (last === today) return {};
  const streak = last === day(-1) ? Math.max(1, number(user.streak)) + 1 : 1;
  return { streak, lastStudyDate: today, longestStreak: Math.max(number(user.longestStreak), streak) };
}
const slug = (value: unknown): string => {
  if (typeof value !== 'string' || !/^[A-Za-z0-9_@.:-]{1,160}$/.test(value)) throw new Error('Invalid id');
  return value;
};
const id = (value: unknown): string => {
  if (typeof value !== 'string' || !value || value.length > 240 || value.includes('/')) throw new Error('Invalid document ID');
  return value;
};
const number = (value: unknown) => Number.isFinite(Number(value)) ? Number(value) : 0;
const staticQuestions = [...historyQuestions, ...mathQuestions, ...getCourseQuestions(6, 'ALL', 10000), ...getCourseQuestions(10, 'ALL', 10000)];

async function getQuestion(questionId: string, flow = false, uid = ''): Promise<any> {
  const canonical = await serverDb.doc(`questionBank/${questionId}`).get();
  if (canonical.exists) {
    const q = canonical.data()!;
    if (q.status !== 'published' || (flow && !isPublicPublishedQuestion(q))) throw new Error('Question is not published for this audience');
    return { ...q, correctAnswerId: q.correctAnswer, xpReward: Math.min(30, Math.max(0, number(q.xpReward) || (q.difficulty === 'hard' ? 20 : 15))) };
  }
  const starter = ALL_COMBINED_STARTER_QUESTIONS.find(q => q.id === questionId) ?? HISTORY_DRILL_QUESTIONS.find(q => q.id === questionId);
  if (starter?.status === 'published') return { ...starter, correctAnswerId: starter.correctAnswer, xpReward: starter.difficulty === 'hard' ? 20 : starter.difficulty === 'medium' ? 15 : 10 };
  const legacy = await serverDb.doc(`questions/${questionId}`).get();
  if (legacy.exists) {
    const data = legacy.data()!;
    if (flow) {
      if (!isPublicPublishedQuestion(data)) throw new Error('Question is not published for this audience');
      const normalized = normalizeLegacyQuestion({ ...data, id: questionId } as any);
      return { ...normalized, correctAnswerId: normalized.correctAnswer };
    }
    // A student who wrote the question knows its key: answering it earns no "correct" reward.
    return { ...data, xpReward: Math.min(30, Math.max(0, number(data.xpReward) || 20)), userGenerated: !!uid && data.createdBy === uid };
  }
  const q = staticQuestions.find(q => q.id === questionId);
  if (!q) throw new Error('Question not found');
  if (flow) {
    const normalized = normalizeLegacyQuestion(q);
    return { ...normalized, correctAnswerId: normalized.correctAnswer };
  }
  return q;
}

async function readablePost(postId: string, uid: string): Promise<any> {
  // Topic cards come from the book, not the database: they can be liked and saved, never answered.
  if (/^lib_flow_\d+$/.test(postId)) return { virtual: true, options: [] };
  if (postId.startsWith('qb_flow_')) {
    const q = await getQuestion(postId.slice(8), true);
    return { ...q, correctAnswer: q.correctAnswerId, virtual: true };
  }
  const snap = await serverDb.doc(`flowPosts/${postId}`).get();
  if (!snap.exists) throw new Error('Post not found');
  const p = snap.data()!;
  if (!['published', 'active'].includes(p.status)) throw new Error('Post is not active');
  if (p.visibility === 'public' || p.authorId === uid) return p;
  if (p.visibility === 'squad' && typeof p.squadId === 'string') {
    const member = await serverDb.doc(`groups/${id(p.squadId)}/members/${uid}`).get();
    const group = await serverDb.doc(`groups/${id(p.squadId)}`).get();
    if (member.exists || group.data()?.ownerId === uid) return p;
  }
  throw new Error('Post access denied');
}

// UID and reward amounts never come from a submitted profile, XP value or role.
async function reward(uid: string, body: any): Promise<any> {
  const kind = body.kind;
  const today = day();
  let key: string, xp = 0, correct = false, subject = '', minutes = 0;
  if (kind === 'question') {
    const questionId = id(body.questionId);
    const q = await getQuestion(questionId, false, uid);
    if (!q.options?.some((option: any) => option.id === body.optionId)) throw new Error('Invalid answer');
    correct = !q.userGenerated && q.correctAnswerId === body.optionId;
    subject = q.subjectId;
    xp = correct ? Math.min(30, number(q.xpReward) || 20) : 5;
    key = `${today}:question:${questionId}`;
  } else if (kind === 'study' || kind === 'feynman') {
    const sessionId = id(body.sessionId);
    const snap = await serverDb.doc(`${kind === 'study' ? 'studySessions' : 'feynmanSessions'}/${sessionId}`).get();
    const data = snap.data();
    if (!snap.exists || data?.userId !== uid) throw new Error('Session access denied');
    if (kind === 'study') {
      minutes = number(data.durationMinutes);
      if (!Number.isInteger(minutes) || minutes < 1 || minutes > 120) throw new Error('Invalid session duration');
      xp = minutes >= 25 ? 50 : 20;
    } else xp = 35;
    key = `${kind}:${sessionId}`;
  } else if (kind === 'daily') { key = `${today}:daily`; xp = 300; }
  else if (kind === 'lesson') {
    // A one-minute lesson of «Пәндер»: paid once per lesson, ever.
    key = `lesson:${slug(body.subjectId)}/${slug(body.blockId)}`;
    xp = 15;
  } else if (kind === 'subjectTest') {
    // A topic, section or subject test of «Пәндер»: 3 XP per right answer, once per test a day.
    const total = Math.min(20, Math.max(1, Math.floor(number(body.total))));
    const right = Math.min(total, Math.max(0, Math.floor(number(body.correct))));
    key = `${today}:stest:${slug(body.subjectId)}/${slug(body.testId)}`;
    xp = Math.max(5, right * 3);
  }
  else throw new Error('Unknown reward');
  const userRef = serverDb.doc(`users/${uid}`);
  const marker = serverDb.doc(`learningRewards/${hash(`${uid}:${key}`)}`);
  const dailyRef = serverDb.doc(`learningRewards/${hash(`${uid}:${today}:totals`)}`);
  return serverDb.runTransaction(async tx => {
    const userSnap = await tx.get(userRef);
    const paid = await tx.get(marker);
    const dailySnap = await tx.get(dailyRef);
    if (!userSnap.exists) throw new Error('User profile not found');
    const user = userSnap.data()!;
    if (paid.exists) return { xpAwarded: 0, stats: user };
    const daily = { history: 0, math: 0, questions: 0, minutes: 0, feynman: 0, lessons: 0, tests: 0, lastStudyAt: 0, ...dailySnap.data() };
    // A session of N minutes cannot be claimed sooner than ~N minutes after the previous one.
    if (kind === 'study' && Date.now() - number(daily.lastStudyAt) < minutes * 48_000) throw new Error('Study session was submitted too soon');
    if (kind === 'daily') {
      const profileSnap = await tx.get(serverDb.doc(`users/${uid}/studyProfiles/current`));
      if (profileSnap.exists) {
        const profile = validateStudyProfile(profileSnap.data(), uid);
        const events = await tx.get(serverDb.collection('learningEvents').where('userId', '==', uid).limit(2000));
        const exams = await tx.get(serverDb.collection('examAttempts').where('userId', '==', uid).limit(2000));
        const sessions = await tx.get(serverDb.collection('studySessions').where('userId', '==', uid).limit(2000));
        const evidence = adaptStudyEvidence(uid,
          events.docs.map(d => ({ ...d.data(), id: d.id })),
          exams.docs.map(d => ({ ...d.data(), id: d.id }))
        );
        const subjectSessions = sessions.docs.map(d => ({
          id: d.id, userId: uid, subjectId: d.data().subjectId,
          durationMinutes: d.data().durationMinutes,
          timestamp: isoTimestamp(d.data().timestamp || d.data().createdAt)
        }));
        const partial = events.size === 2000 || exams.size === 2000 || sessions.size === 2000;
        const plan = buildStudyWeek(profile, evidence.events, subjectSessions, new Date(), partial)[0];
        if (!plan.tasks.length || plan.tasks.some(t =>
          t.questionsCompleted < t.questionTarget || t.studyMinutesCompleted < t.studyMinutesTarget
        )) throw new Error('Daily mission is not complete');
      } else if (daily.history < 20 || daily.math < 15 || daily.minutes < 30) {
        // Compatibility for existing accounts until they opt into personal planning.
        throw new Error('Daily mission is not complete');
      }
    }
    // Bound self-reported practice rewards; no client-controlled numeric grant.
    if ((kind === 'question' && daily.questions >= 100) || (kind === 'study' && daily.minutes + minutes > 240) || (kind === 'feynman' && daily.feynman >= 10)
      || (kind === 'lesson' && daily.lessons >= 60) || (kind === 'subjectTest' && daily.tests >= 20)) throw new Error('Daily reward limit reached');
    const stats: any = { xp: number(user.xp) + xp, weeklyXp: number(user.weeklyXp) + xp, ...streakFields(user) };
    if (kind === 'lesson') daily.lessons++;
    if (kind === 'subjectTest') daily.tests++;
    if (kind === 'question') {
      stats.totalQuestions = number(user.totalQuestions) + 1;
      stats.correctQuestions = number(user.correctQuestions) + (correct ? 1 : 0);
      stats.accuracy = Math.round(stats.correctQuestions / stats.totalQuestions * 100);
      stats.questionsToday = user.questionsDate === today ? number(user.questionsToday) + 1 : 1;
      stats.questionsDate = today;
      daily.questions++;
      if (subject === 'history') daily.history++;
      if (['math', 'math_literacy'].includes(subject)) daily.math++;
    }
    if (kind === 'study') { stats.studyMinutes = number(user.studyMinutes) + minutes; daily.minutes += minutes; daily.lastStudyAt = Date.now(); }
    if (kind === 'feynman') daily.feynman++;
    // Read membership before any writes; currentGroupId alone cannot grant membership.
    const groupId = typeof user.currentGroupId === 'string' ? user.currentGroupId : typeof body.groupId === 'string' ? body.groupId : null;
    const memberRef = groupId && !groupId.includes('/') ? serverDb.doc(`groups/${groupId}/members/${uid}`) : null;
    const member = memberRef ? await tx.get(memberRef) : null;
    const groupRef = member?.exists ? serverDb.doc(`groups/${groupId}`) : null;
    const group = groupRef ? await tx.get(groupRef) : null;
    // Clan points and the weekly league: read inside the same transaction, written below.
    const addClanXp = await clanRewardHook(tx, uid, user);
    tx.update(userRef, stats);
    addClanXp?.(xp);
    if (memberRef && member?.exists) tx.update(memberRef, stats);
    if (groupRef && group?.exists) tx.update(groupRef, { currentXp: FieldValue.increment(xp) });
    tx.set(marker, { uid, kind, key, xp, awardedAt: new Date().toISOString() });
    tx.set(dailyRef, daily);
    return { xpAwarded: xp, stats: { ...user, ...stats } };
  });
}

async function flowAnswer(uid: string, body: any): Promise<any> {
  const postId = id(body.postId);
  const post = await readablePost(postId, uid);
  if (!post.options?.some((o: any) => o.id === body.selectedAnswer)) throw new Error('Invalid answer');
  const ref = serverDb.doc(`flowResponses/resp_${postId}_${uid}`);
  const statRef = serverDb.doc(`flowQuestionStats/${postId}`);
  const userRef = serverDb.doc(`users/${uid}`);
  return serverDb.runTransaction(async tx => {
    const existing = await tx.get(ref);
    const statsSnap = await tx.get(statRef);
    const userSnap = await tx.get(userRef);
    if (existing.exists) return { isFirstAnswer: false, response: existing.data() };
    const correct = post.correctAnswer === body.selectedAnswer;
    const stats = statsSnap.data() || { answerCount: number(post.answerCount), correctCount: number(post.correctCount), optionCounts: post.optionCounts || {} };
    const user = userSnap.data() || {};
    const combo = correct ? number(user.flowCurrentCombo) + 1 : 0;
    const response = { id: ref.id, postId, userId: uid, userName: user.displayName || user.name || 'Student', selectedAnswer: body.selectedAnswer, isCorrect: correct, answeredAt: new Date().toISOString() };
    const aggregate = { postId, answerCount: number(stats.answerCount) + 1, correctCount: number(stats.correctCount) + (correct ? 1 : 0), optionCounts: { A: 0, B: 0, C: 0, D: 0, ...stats.optionCounts, [body.selectedAnswer]: number(stats.optionCounts?.[body.selectedAnswer]) + 1 }, updatedAt: response.answeredAt };
    tx.create(ref, response); tx.set(statRef, aggregate);
    if (!post.virtual) tx.update(serverDb.doc(`flowPosts/${postId}`), { answerCount: aggregate.answerCount, correctCount: aggregate.correctCount, optionCounts: aggregate.optionCounts });
    if (userSnap.exists) tx.update(userRef, { ...streakFields(user), totalFlowAnswers: number(user.totalFlowAnswers) + 1, totalFlowCorrect: number(user.totalFlowCorrect) + (correct ? 1 : 0), flowCurrentCombo: combo, bestCombo: Math.max(number(user.bestCombo), combo), bossesDefeated: number(user.bossesDefeated) + (correct && number(stats.answerCount) >= 20 && number(stats.correctCount) / number(stats.answerCount) <= 0.35 ? 1 : 0) });
    return { isFirstAnswer: true, response };
  });
}

async function flowEngagement(uid: string, body: any): Promise<any> {
  const postId = id(body.postId), action = body.action;
  const post = await readablePost(postId, uid);
  const fields: Record<string, string> = { like: 'likeCount', hard: 'hardCount', save: 'saveCount', comment: 'commentCount', report: 'reportCount' };
  if (!fields[action]) throw new Error('Invalid engagement');
  let evidence: any;
  if (action === 'comment' || action === 'report') {
    const snap = await serverDb.doc(`${action === 'comment' ? 'flowComments' : 'flowReports'}/${id(body.documentId)}`).get();
    evidence = snap.data();
    if (!snap.exists || evidence.postId !== postId || (action === 'comment' ? evidence.authorId : evidence.reportedByUserId) !== uid) throw new Error('Engagement access denied');
  }
  const marker = serverDb.doc(action === 'save' ? `flowSaved/save_${postId}_${uid}` : `flowEngagements/${hash(`${uid}:${postId}:${action}:${body.documentId || ''}`)}`);
  const postRef = serverDb.doc(`flowPosts/${postId}`);
  return serverDb.runTransaction(async tx => {
    const old = await tx.get(marker);
    const current = !post.virtual ? await tx.get(postRef) : null;
    const active = action === 'report' ? true : action === 'comment' ? evidence.status !== 'deleted' : body.active === true;
    const wasActive = old.exists && old.data()?.active !== false;
    if (active !== wasActive) {
      if (active) tx.set(marker, { id: marker.id, userId: uid, postId, active: true, savedAt: new Date().toISOString() });
      else tx.delete(marker);
      if (current?.exists) tx.update(postRef, { [fields[action]]: Math.max(0, number(current.data()?.[fields[action]]) + (active ? 1 : -1)) });
    }
    return { active };
  });
}

export async function completeStoryChapter(uid: string, body: any): Promise<any> {
  if (!['physics_project_zero', CHRONICLE_ID, ENGLISH_ID].includes(body.courseId)) throw new Error('Unknown story course');
  const history = body.courseId === CHRONICLE_ID;
  const season = body.courseId === ENGLISH_ID ? ENGLISH_COURSE.seasons[0] : history ? CHRONICLE_COURSE.seasons[0] : SEASON_1_MECHANICS;
  const chapters = season.chapters;
  const index = chapters.findIndex(ch => ch.id === body.chapterId && ch.isPlayable);
  if (index < 0) throw new Error('Chapter is not playable');
  const chapter = chapters[index], next = chapters[index + 1];
  // Accept only client-writable bookmark fields, never client completion/unlocks/XP.
  const bookmark: Record<string, any> = {};
  if (body.bookmark) {
    const incoming = body.bookmark, patch = incoming.patch || {};
    if (JSON.stringify(incoming).length > 400_000 || !chapter.scenes.some(s => s.id === incoming.sceneId)) throw new Error('Invalid Story completion bookmark');
    bookmark.lastSceneId = incoming.sceneId;
    if (patch.lastCheckpointId && chapter.scenes.some(s => s.id === patch.lastCheckpointId && s.isCheckpoint)) bookmark.lastCheckpointId = patch.lastCheckpointId;
    if (patch.choiceMemory && typeof patch.choiceMemory === 'object') bookmark.choiceMemory = Object.fromEntries(Object.entries(patch.choiceMemory).filter(([key, value]) => ['trustedKai', 'riskPreference', 'savedDrone', 'bridgeApproach', 'energyStrategy'].includes(key) && typeof value === 'string'));
    if (patch.sceneStates && typeof patch.sceneStates === 'object') {
      bookmark.sceneStates = Object.fromEntries(chapter.scenes.filter(s => patch.sceneStates[s.id] && typeof patch.sceneStates[s.id] === 'object').map(s => [s.id, Object.fromEntries(Object.entries(patch.sceneStates[s.id]).filter(([key]) => ['inspected', 'hintLevel', 'values', 'answer', 'order', 'explored', 'resolved', 'attempts', 'mistakes'].includes(key)))]));
    }
  }
  const ref = serverDb.doc(`storyProgress/${uid}_${body.courseId}`);
  const marker = serverDb.doc(`learningRewards/${hash(`${uid}:story:${chapter.id}`)}`);
  return serverDb.runTransaction(async tx => {
    const snap = await tx.get(ref);
    const awarded = await tx.get(marker);
    const now = new Date().toISOString();
    const raw = snap.data();
    if (raw?.userId && raw.userId !== uid) throw Object.assign(new Error('Story progress owner mismatch'), { code: 'permission-denied' });
    // First-time progress remains supported; derive defaults from the server catalog.
    const defaultProgress: UserStoryProgress = {
      userId: uid, courseId: body.courseId, seasonId: season.id,
      currentChapterId: chapters[0].id, completedChapterIds: [], totalXpEarned: 0, startedAt: now, lastPlayedAt: now, soundEnabled: false,
      chapterStates: Object.fromEntries(chapters.map((ch, i) => [ch.id, { status: i ? 'locked' : 'available' }])),
    };
    const progress: UserStoryProgress = { ...defaultProgress, ...raw, chapterStates: { ...defaultProgress.chapterStates, ...raw?.chapterStates } };
    progress.chapterStates[chapter.id] = { ...progress.chapterStates[chapter.id], ...bookmark, ...(bookmark.sceneStates ? { sceneStates: { ...progress.chapterStates[chapter.id]?.sceneStates, ...bookmark.sceneStates } } : {}) };
    if (awarded.exists || progress.completedChapterIds.includes(chapter.id)) {
      // Also acknowledge the submitted bookmark on retries after a lost response.
      tx.set(ref, removeUndefined(progress)); return { progress, xpAwarded: 0 };
    }
    if (index > 0 && !progress.completedChapterIds.includes(chapters[index - 1].id)) throw new Error('Previous chapter is incomplete');
    if (body.courseId === ENGLISH_ID && !englishEvidence(progress.chapterStates[chapter.id]?.sceneStates || {})) throw new Error('English episode evidence is incomplete');
    if (history && chapter.scenes.some(scene => scene.chronicle && !evaluateChronicle(scene.chronicle, progress.chapterStates[chapter.id]?.sceneStates?.[scene.id] || {}))) throw new Error('Chronicle evidence is incomplete');
    if (chapter.scenes.some(scene => scene.fallingBridge && !bridgeSolved(scene.fallingBridge, progress.chapterStates[chapter.id]?.sceneStates?.[scene.id] || {}))) throw new Error('Bridge evidence is incomplete');
    if (chapter.scenes.some(scene => scene.momentum && !momentumSolved(scene.momentum, progress.chapterStates[chapter.id]?.sceneStates?.[scene.id] || {}, progress.chapterStates))) throw new Error('Momentum echo evidence is incomplete');
    if (chapter.scenes.some(scene => scene.energyCore && !energySolved(scene.energyCore, progress.chapterStates[chapter.id]?.sceneStates?.[scene.id] || {}))) throw new Error('Energy ecosystem evidence is incomplete');
    const states: UserStoryProgress['chapterStates'] = { ...progress.chapterStates, [chapter.id]: { ...progress.chapterStates[chapter.id], status: 'completed', score: Math.max(0, Math.min(100, number(body.score))), completedAt: now } };
    if (next && (!states[next.id] || states[next.id].status === 'locked')) states[next.id] = { ...states[next.id], status: 'available' };
    const updated = { ...progress, currentChapterId: next?.id || chapter.id, completedChapterIds: [...progress.completedChapterIds, chapter.id], chapterStates: states, totalXpEarned: number(progress.totalXpEarned) + chapter.xpReward, lastPlayedAt: now };
    tx.set(ref, removeUndefined(updated)); tx.create(marker, { uid, kind: 'story', chapterId: chapter.id, xp: chapter.xpReward, awardedAt: now });
    return { progress: updated, xpAwarded: chapter.xpReward };
  });
}


async function joinGroup(uid: string, body: any): Promise<any> {
  const code = typeof body.inviteCode === 'string' ? body.inviteCode.trim().toUpperCase() : '';
  if (!code || code.length > 80) throw new Error('Invalid invite code');
  const matches = await serverDb.collection('groups').where('inviteCode', '==', code).limit(1).get();
  if (matches.empty) return { group: null }; // Client retains its existing default-squad fallback.
  const groupRef = matches.docs[0].ref;
  const memberRef = groupRef.collection('members').doc(uid);
  const userRef = serverDb.doc(`users/${uid}`);
  return serverDb.runTransaction(async tx => {
    const groupSnap = await tx.get(groupRef);
    const userSnap = await tx.get(userRef);
    const member = await tx.get(memberRef);
    const group = groupSnap.data();
    if (!group || group.inviteCode !== code || !userSnap.exists) throw new Error('Invitation is no longer valid');
    if (!member.exists) {
      const fields = ['id', 'email', 'name', 'displayName', 'avatar', 'username', 'bio', 'selectedSubjects', 'status', 'statusText', 'lastSeen', 'targetToday', 'strongestSubject', 'weakestSubject', 'isCurrentUser', 'xp', 'weeklyXp', 'streak', 'questionsToday', 'totalQuestions', 'correctQuestions', 'accuracy', 'studyMinutes'];
      const profile = Object.fromEntries(Object.entries(userSnap.data()!).filter(([key]) => fields.includes(key)));
      tx.create(memberRef, { ...profile, id: uid, role: group.ownerId === uid ? 'owner' : 'member', joinedAt: new Date().toISOString() });
    }
    tx.update(userRef, { currentGroupId: groupRef.id });
    return { group: { ...group, id: groupRef.id } };
  });
}

export function registerTrustedMutations(app: Express): void {
  const endpoint = (operation: (uid: string, body: any) => Promise<any>): RequestHandler => async (req: AuthenticatedRequest, res) => {
    try { res.json(await operation(req.firebaseUser!.uid, req.body || {})); }
    catch (error) { console.error('Trusted mutation failed:', error); res.status(400).json({ error: error instanceof Error ? error.message : 'Write failed' }); }
  };
  app.post('/api/learning/reward', endpoint(reward));
  app.post('/api/flow/answer', endpoint(flowAnswer));
  app.post('/api/flow/engagement', endpoint(flowEngagement));
  app.post('/api/story/complete-chapter', async (req: AuthenticatedRequest, res) => {
    if (!req.firebaseUser?.uid) { console.error('[story:auth]', 'Firebase ID token required.'); res.status(401).json({ error: 'Firebase ID token required.', stage: 'auth' }); return; }
    try { res.json(await completeStoryChapter(req.firebaseUser.uid, req.body || {})); }
    catch (error) {
      const code = String((error as any)?.code || 'story/completion-failed');
      const stage = ['8', 'resource-exhausted'].includes(code) ? 'quota' : ['7', 'permission-denied'].includes(code) ? 'rules' : 'completion-api';
      console.error('[story:completion-api]', { courseId: req.body?.courseId, chapterId: req.body?.chapterId }, error);
      if (stage !== 'completion-api') console.error('[story:' + stage + ']', error);
      res.status(stage === 'quota' || stage === 'rules' || code === '14' || code === 'unavailable' ? 503 : 400).json({ error: error instanceof Error ? error.message : String(error), code, stage });
    }
  });
  app.post('/api/groups/join', endpoint(joinGroup));
}
