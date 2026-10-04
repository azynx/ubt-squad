import {
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit as firestoreLimit,
  increment
} from 'firebase/firestore';
import { db, auth } from '../lib/firebase';
import {
  FlowPost,
  FlowResponse,
  FlowComment,
  FlowSaved,
  FlowReport,
  FlowVisibility,
  FlowQuestionStats,
  FlowUserStats,
  BossConfig,
  DEFAULT_BOSS_CONFIG,
  CreatorProfileData,
  FlowChallenge,
  FlowCandidateScoreBreakdown
} from '../types/flow';
import { loadQuestionBank } from './questionBankService';
import { QuestionBankItem } from '../data/questionBank/types';
import {
  getFlowUserPreferences,
  getFlowUserTopicStats,
  recordFlowAnswerSignal,
  rankForYouFeed,
  recordFlowPostSeen,
  recordFlowPostSkip,
  hideCreatorForUser,
  addLessPreferredTopic,
  getRealSquadAnswerProof
} from './flowAlgorithmService';
import { recordQuestionAttempt } from './learningEventService';

export {
  recordFlowPostSeen,
  recordFlowPostSkip,
  hideCreatorForUser,
  addLessPreferredTopic,
  getRealSquadAnswerProof
};

export const latestScoreBreakdowns = new Map<string, FlowCandidateScoreBreakdown>();

export function getPostScoreBreakdown(postId: string): FlowCandidateScoreBreakdown | undefined {
  return latestScoreBreakdowns.get(postId);
}

// Convert a QuestionBankItem into a FlowPost representation (using zero default stats for real data integrity)
export function questionBankItemToFlowPost(q: QuestionBankItem): FlowPost {
  return {
    id: `qb_flow_${q.id}`,
    authorId: 'system_curator',
    authorName: 'ҰБТ SQUAD Ұстазы',
    authorAvatar: '👑',
    type: 'question',
    subjectId: q.subjectId === 'math_literacy' ? 'math' : 'history',
    subjectName: q.subjectId === 'math_literacy' ? 'Математикалық сауаттылық' : 'Қазақстан тарихы',
    topicId: q.topicId,
    topicName: q.topicName,
    questionText: q.questionText,
    options: q.options.map((o) => ({ id: o.id, text: o.text })),
    correctAnswer: q.correctAnswer,
    explanation: q.explanation,
    tags: [
      q.subjectId === 'math_literacy' ? '#матсауат' : '#тарих',
      `#${q.topicId.replace(/_/g, '')}`
    ],
    visibility: 'public',
    createdAt: q.createdAt || '2026-01-01T00:00:00Z',
    updatedAt: q.updatedAt || '2026-01-01T00:00:00Z',
    status: 'active',
    sourceType: 'question_bank',
    sourceQuestionId: q.id,
    answerCount: 0,
    correctCount: 0,
    optionCounts: {
      A: 0,
      B: 0,
      C: 0,
      D: 0
    },
    likeCount: 0,
    saveCount: 0,
    commentCount: 0
  };
}

// In-memory cache for user responses, saved posts, and question statistics during session
const localUserResponses = new Map<string, FlowResponse>();
const localUserSavedPostIds = new Set<string>();
const localUserLikedPostIds = new Set<string>();
const localUserAnsweredPostIds = new Set<string>();
const localQuestionStatsCache = new Map<string, FlowQuestionStats>();

/**
 * Fetch real question statistics from Firestore flowQuestionStats collection
 */
export async function fetchRealQuestionStats(): Promise<Map<string, FlowQuestionStats>> {
  try {
    const snap = await getDocs(collection(db, 'flowQuestionStats'));
    snap.forEach((d) => {
      const data = d.data() as FlowQuestionStats;
      localQuestionStatsCache.set(d.id, {
        postId: d.id,
        answerCount: data.answerCount || 0,
        correctCount: data.correctCount || 0,
        optionCounts: data.optionCounts || { A: 0, B: 0, C: 0, D: 0 }
      });
    });
  } catch (err) {
    console.warn('Real question stats fetch note:', err);
  }
  return localQuestionStatsCache;
}

/**
 * Merge question stats into a post
 */
function applyStatsToPost(post: FlowPost, statsMap: Map<string, FlowQuestionStats>): FlowPost {
  const stats = statsMap.get(post.id);
  if (!stats) return post;

  return {
    ...post,
    answerCount: Math.max(post.answerCount || 0, stats.answerCount || 0),
    correctCount: Math.max(post.correctCount || 0, stats.correctCount || 0),
    optionCounts: {
      A: Math.max(post.optionCounts?.A || 0, stats.optionCounts?.A || 0),
      B: Math.max(post.optionCounts?.B || 0, stats.optionCounts?.B || 0),
      C: Math.max(post.optionCounts?.C || 0, stats.optionCounts?.C || 0),
      D: Math.max(post.optionCounts?.D || 0, stats.optionCounts?.D || 0)
    }
  };
}

export interface FlowDebugExclusion {
  postId: string;
  authorName: string;
  authorUsername?: string;
  questionSnippet: string;
  visibility: string;
  status: string;
  reason:
    | 'hidden by visibility'
    | 'not published'
    | 'filtered by recommendation'
    | 'hidden by user preference'
    | 'permission denied';
  details?: string;
}

/**
 * Fetch Flow Posts with pagination, category/subtab filtering (For You, Hardest, Trending, Following, Squad, Saved)
 */
export async function fetchFlowPosts(params: {
  tab: 'for_you' | 'hardest' | 'trending' | 'following' | 'squad' | 'saved';
  currentUserId?: string;
  currentSquadId?: string;
  weakestSubject?: string;
  strongestSubject?: string;
  selectedTag?: string;
  offset?: number;
  limitCount?: number;
  isAdmin?: boolean;
}): Promise<{ posts: FlowPost[]; hasMore: boolean; debugExclusions?: FlowDebugExclusion[] }> {
  const { tab, currentUserId, currentSquadId, weakestSubject, strongestSubject, selectedTag, offset = 0, limitCount = 15, isAdmin = false } = params;

  // 1. Fetch user-created posts from Firestore
  let firestorePosts: FlowPost[] = [];
  let allRawFirestorePostsForDebug: FlowPost[] = [];
  let debugError: string | null = null;

  try {
    const postsRef = collection(db, 'flowPosts');
    let q;

    if (tab === 'squad') {
      if (!currentSquadId) {
        return { posts: [], hasMore: false };
      }
      q = query(
        postsRef,
        where('squadId', '==', currentSquadId)
      );
    } else if (tab === 'following') {
      if (!currentUserId) {
        return { posts: [], hasMore: false };
      }
      // Fetch users followed by current user
      const followsSnap = await getDocs(
        query(collection(db, 'flowFollows'), where('followerId', '==', currentUserId))
      );
      const followingIds = new Set<string>();
      followsSnap.forEach((d) => followingIds.add(d.data().followingId));

      if (followingIds.size === 0) {
        return { posts: [], hasMore: false };
      }

      // Fetch public active & published posts
      const publicSnap = await getDocs(
        query(postsRef, where('visibility', '==', 'public'))
      );
      const followedPosts: FlowPost[] = [];
      publicSnap.forEach((d) => {
        const p = { id: d.id, ...(d.data() as Omit<FlowPost, 'id'>) };
        if (p.status === 'published' || p.status === 'active') {
          if (followingIds.has(p.authorId)) {
            followedPosts.push(p);
          }
        }
      });
      followedPosts.sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      firestorePosts = followedPosts;
    } else if (tab === 'saved') {
      if (!currentUserId) {
        return { posts: [], hasMore: false };
      }
      // Fetch saved references
      const savedRef = collection(db, 'flowSaved');
      const savedQuery = query(savedRef, where('userId', '==', currentUserId));
      const savedSnap = await getDocs(savedQuery);
      const savedPostIds = new Set<string>();
      savedSnap.forEach((d) => {
        savedPostIds.add(d.data().postId);
      });
      localUserSavedPostIds.forEach((id) => savedPostIds.add(id));

      if (savedPostIds.size === 0) {
        return { posts: [], hasMore: false };
      }

      const qbItems = await loadQuestionBank();
      const allQbFlowPosts = qbItems.map(questionBankItemToFlowPost);
      const savedList: FlowPost[] = [];

      allQbFlowPosts.forEach((p) => {
        if (savedPostIds.has(p.id)) {
          savedList.push(p);
        }
      });

      for (const pid of savedPostIds) {
        if (!pid.startsWith('qb_flow_')) {
          try {
            const pDoc = await getDoc(doc(db, 'flowPosts', pid));
            if (pDoc.exists()) {
              savedList.push({ id: pDoc.id, ...(pDoc.data() as Omit<FlowPost, 'id'>) });
            }
          } catch (e) {}
        }
      }

      const paged = savedList.slice(offset, offset + limitCount);
      return { posts: paged, hasMore: offset + limitCount < savedList.length };
    } else {
      // 'for_you', 'hardest', 'trending': Public feed includes all public posts (published & active)
      q = query(postsRef, where('visibility', '==', 'public'));
    }

    if (q) {
      const snap = await getDocs(q);
      snap.forEach((d) => {
        const p = { id: d.id, ...(d.data() as Omit<FlowPost, 'id'>) };
        allRawFirestorePostsForDebug.push(p);
        // Both 'published' and 'active' status are valid visible feed posts
        if (p.status === 'published' || p.status === 'active') {
          firestorePosts.push(p);
        }
      });
      firestorePosts.sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    }

    // For admin debug: also load any non-public posts if admin requested debug
    if (isAdmin) {
      try {
        const allPostsSnap = await getDocs(postsRef);
        allRawFirestorePostsForDebug = [];
        allPostsSnap.forEach((d) => {
          allRawFirestorePostsForDebug.push({ id: d.id, ...(d.data() as Omit<FlowPost, 'id'>) });
        });
      } catch (err: any) {
        debugError = err.message || 'Permission denied on full posts collection';
      }
    }
  } catch (err: any) {
    console.warn('Flow posts query note:', err);
    if (err.message && err.message.includes('permission')) {
      debugError = 'permission denied';
    }
  }

  // Fetch real question stats map
  const statsMap = await fetchRealQuestionStats();

  // Apply real stats to firestore posts
  firestorePosts = firestorePosts.map((p) => applyStatsToPost(p, statsMap));

  // If tab is 'following' or 'squad', return without QB posts
  if (tab === 'following' || tab === 'squad') {
    let list = firestorePosts;
    if (selectedTag) {
      list = list.filter((p) => p.tags && p.tags.includes(selectedTag));
    }
    const paged = list.slice(offset, offset + limitCount);
    return {
      posts: paged,
      hasMore: offset + limitCount < list.length
    };
  }

  // Question bank posts
  const qbItems = await loadQuestionBank();
  let qbFlowPosts = qbItems.map(questionBankItemToFlowPost);
  qbFlowPosts = qbFlowPosts.map((p) => applyStatsToPost(p, statsMap));

  let allAvailable = [...firestorePosts, ...qbFlowPosts];

  // Optional tag filter
  if (selectedTag) {
    allAvailable = allAvailable.filter((p) => p.tags && p.tags.includes(selectedTag));
  }

  // ==========================================
  // HARDEST TODAY ("🔥 Қиындары")
  // ==========================================
  if (tab === 'hardest') {
    // Only include questions with at least 5 real responses to ensure data validity
    const MIN_RESPONSES_FOR_HARDEST = 5;
    const questionsWithEnoughData = allAvailable.filter(
      (p) => p.status === 'active' && p.answerCount >= MIN_RESPONSES_FOR_HARDEST
    );

    // Sort by correct-rate ascending (lowest correct percentage first)
    questionsWithEnoughData.sort((a, b) => {
      const rateA = a.correctCount / Math.max(a.answerCount, 1);
      const rateB = b.correctCount / Math.max(b.answerCount, 1);
      if (rateA !== rateB) {
        return rateA - rateB;
      }
      return b.answerCount - a.answerCount;
    });

    const paged = questionsWithEnoughData.slice(offset, offset + limitCount);
    return {
      posts: paged,
      hasMore: offset + limitCount < questionsWithEnoughData.length
    };
  }

  // ==========================================
  // TRENDING ("📈 Танымал")
  // ==========================================
  if (tab === 'trending') {
    // Deterministic formula from real activity:
    // trendScore = (recentAnswers * 2) + (recentComments * 3) + (recentLikes * 3) + (recentSaves * 4)
    const activePosts = allAvailable.filter((p) => p.status === 'active');
    activePosts.sort((a, b) => {
      const scoreA =
        (a.answerCount || 0) * 2 +
        (a.commentCount || 0) * 3 +
        (a.likeCount || 0) * 3 +
        (a.saveCount || 0) * 4;
      const scoreB =
        (b.answerCount || 0) * 2 +
        (b.commentCount || 0) * 3 +
        (b.likeCount || 0) * 3 +
        (b.saveCount || 0) * 4;

      if (scoreB !== scoreA) {
        return scoreB - scoreA;
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

    const paged = activePosts.slice(offset, offset + limitCount);
    return {
      posts: paged,
      hasMore: offset + limitCount < activePosts.length
    };
  }

  // ==========================================
  // FOR YOU (V4: PERSONALIZED DETERMINISTIC RANKING)
  // ==========================================
  let followedSet = new Set<string>();
  let userStatsMap = new Map();
  let preferences = undefined;

  if (currentUserId) {
    try {
      const followsSnap = await getDocs(
        query(collection(db, 'flowFollows'), where('followerId', '==', currentUserId))
      );
      followsSnap.forEach((d) => followedSet.add(d.data().followingId));
      userStatsMap = await getFlowUserTopicStats(currentUserId);
      preferences = await getFlowUserPreferences(currentUserId);
    } catch (e) {}
  }

  const { rankedPosts, scoreBreakdowns } = rankForYouFeed({
    candidates: allAvailable,
    userId: currentUserId,
    profileSubjects: ['math', 'history', 'djt', 'general'],
    weakestSubject,
    strongestSubject,
    userTopicStats: userStatsMap,
    preferences,
    followedAuthorIds: followedSet,
    answeredPostIds: localUserAnsweredPostIds,
    limitCount: allAvailable.length
  });

  scoreBreakdowns.forEach((v, k) => {
    latestScoreBreakdowns.set(k, v);
  });

  const paged = rankedPosts.slice(offset, offset + limitCount);

  let debugExclusions: FlowDebugExclusion[] | undefined = undefined;
  if (isAdmin) {
    debugExclusions = [];
    if (debugError) {
      debugExclusions.push({
        postId: 'system',
        authorName: 'System',
        questionSnippet: 'База деректеріне сұраныс қатесі',
        visibility: 'any',
        status: 'error',
        reason: 'permission denied',
        details: debugError
      });
    }

    const currentIncludedIds = new Set(paged.map((p) => p.id));
    for (const rawP of allRawFirestorePostsForDebug) {
      if (!currentIncludedIds.has(rawP.id)) {
        let reason: FlowDebugExclusion['reason'] = 'filtered by recommendation';
        let details = 'Беттеу (paging) немесе ұсыныс ұпайы төмен болғандықтан көрсетілмеді';

        if (rawP.visibility !== 'public' && tab === 'for_you') {
          reason = 'hidden by visibility';
          details = `Көріну мәртебесі: "${rawP.visibility}" ("Саған" лентасы үшін public болуы тиіс)`;
        } else if (rawP.status !== 'published' && rawP.status !== 'active') {
          reason = 'not published';
          details = `Статусы: "${rawP.status}" ("published" немесе "active" емес)`;
        } else if (preferences?.hiddenAuthorIds?.includes(rawP.authorId)) {
          reason = 'hidden by user preference';
          details = 'Автор қолданушы тарапынан жасырылған (hiddenAuthorIds)';
        } else if (preferences?.lessPreferredTopics?.includes(rawP.topicName)) {
          reason = 'filtered by recommendation';
          details = `«${rawP.topicName}» тақырыбы аз көрсетілетін тақырыптар тізімінде`;
        }

        debugExclusions.push({
          postId: rawP.id,
          authorName: rawP.authorName || 'Белгісіз',
          authorUsername: rawP.authorUsername,
          questionSnippet: rawP.questionText?.slice(0, 60) || '',
          visibility: rawP.visibility,
          status: rawP.status,
          reason,
          details
        });
      }
    }
  }

  return {
    posts: paged,
    hasMore: offset + limitCount < rankedPosts.length,
    debugExclusions
  };
}

/**
 * Check if the user already answered this post
 */
export async function checkUserAnswered(
  postId: string,
  userId?: string
): Promise<FlowResponse | null> {
  const localKey = `${postId}_${userId || 'guest'}`;
  if (localUserResponses.has(localKey)) {
    return localUserResponses.get(localKey)!;
  }

  if (!userId) return null;

  try {
    const respId = `resp_${postId}_${userId}`;
    const docSnap = await getDoc(doc(db, 'flowResponses', respId));
    if (docSnap.exists()) {
      const data = { id: docSnap.id, ...(docSnap.data() as Omit<FlowResponse, 'id'>) };
      localUserResponses.set(localKey, data);
      localUserAnsweredPostIds.add(postId);
      return data;
    }
  } catch (err) {}

  return null;
}

/**
 * Submit user answer to a Flow question
 */
export async function submitFlowAnswer(params: {
  postId: string;
  selectedAnswer: 'A' | 'B' | 'C' | 'D';
  isCorrect: boolean;
  userId: string;
  userName: string;
  responseTimeMs?: number;
  subjectId?: string;
  topicId?: string;
  topicName?: string;
  isQuestionBank?: boolean;
}): Promise<{ isFirstAnswer: boolean; response: FlowResponse }> {
  const { postId, selectedAnswer, isCorrect, userId, userName, responseTimeMs, subjectId, topicId, topicName, isQuestionBank } = params;

  const respId = `resp_${postId}_${userId}`;
  const response: FlowResponse = {
    id: respId,
    postId,
    userId,
    userName,
    selectedAnswer,
    isCorrect,
    answeredAt: new Date().toISOString(),
    responseTimeMs
  };

  const localKey = `${postId}_${userId}`;
  let isFirstAnswer = !localUserResponses.has(localKey);

  // If not found in local cache, verify if response doc already existed in Firestore
  if (isFirstAnswer && userId) {
    try {
      const existingSnap = await getDoc(doc(db, 'flowResponses', respId));
      if (existingSnap.exists()) {
        isFirstAnswer = false;
      }
    } catch (e) {}
  }

  // Cache locally
  localUserResponses.set(localKey, response);

  // Write response doc
  try {
    await setDoc(doc(db, 'flowResponses', respId), removeUndefined(response), { merge: true });

    // ONLY increment global question statistics and user topic profile if this is the user's first answer
    if (isFirstAnswer) {
      // Deterministically record learning signal for V4 Personalized "Саған" ranking
      if (userId) {
        recordFlowAnswerSignal({
          userId,
          subjectId: subjectId || 'general',
          topicId: topicId || 'general',
          topicName: topicName || 'Жалпы тақырып',
          isCorrect,
          responseTimeMs
        }).catch((err) => console.warn('Record answer signal note:', err));

        // Record standardized LearningEvent for Proof Engine
        recordQuestionAttempt({
          questionId: postId,
          subjectId: subjectId || 'general',
          topicId: topicId,
          source: 'flow',
          correct: isCorrect,
          selectedAnswer,
          responseTimeMs,
          metadata: {
            isQuestionBank: !!isQuestionBank,
            topicName: topicName || undefined
          }
        }).catch((err) => {
          console.debug('[LearningEventEngine] Flow answer event note:', err);
        });
      }

      // 1. Update dedicated flowQuestionStats collection (works for both user posts & question bank posts)
      const qStatsRef = doc(db, 'flowQuestionStats', postId);
      const qStatsPayload: any = {
        postId,
        answerCount: increment(1),
        [`optionCounts.${selectedAnswer}`]: increment(1),
        updatedAt: new Date().toISOString()
      };
      if (isCorrect) {
        qStatsPayload.correctCount = increment(1);
      }
      await setDoc(qStatsRef, qStatsPayload, { merge: true }).catch(() => {});

      // Update local question stats cache
      const cached = localQuestionStatsCache.get(postId) || {
        postId,
        answerCount: 0,
        correctCount: 0,
        optionCounts: { A: 0, B: 0, C: 0, D: 0 }
      };
      cached.answerCount += 1;
      if (isCorrect) cached.correctCount += 1;
      if (!cached.optionCounts) cached.optionCounts = { A: 0, B: 0, C: 0, D: 0 };
      cached.optionCounts[selectedAnswer] = (cached.optionCounts[selectedAnswer] || 0) + 1;
      localQuestionStatsCache.set(postId, cached);

      // 2. If it's a user post stored in Firestore, also increment flowPosts doc
      if (!isQuestionBank && !postId.startsWith('qb_flow_')) {
        const postRef = doc(db, 'flowPosts', postId);
        const updatePayload: any = {
          answerCount: increment(1),
          [`optionCounts.${selectedAnswer}`]: increment(1)
        };
        if (isCorrect) {
          updatePayload.correctCount = increment(1);
        }
        await updateDoc(postRef, updatePayload).catch(() => {});
      }
    }
  } catch (err) {
    console.warn('Flow answer submission note:', err);
  }

  return { isFirstAnswer, response };
}

/**
 * Fetch permanent Flow statistics for user from Firestore
 */
export async function getUserFlowStats(userId: string): Promise<FlowUserStats> {
  const defaultStats: FlowUserStats = {
    userId,
    totalFlowAnswers: 0,
    totalFlowCorrect: 0,
    bestCombo: 0,
    bossesDefeated: 0,
    updatedAt: new Date().toISOString()
  };

  if (!userId) return defaultStats;

  try {
    const userDoc = await getDoc(doc(db, 'users', userId));
    if (userDoc.exists()) {
      const data = userDoc.data();
      return {
        userId,
        totalFlowAnswers: Number(data.totalFlowAnswers) || 0,
        totalFlowCorrect: Number(data.totalFlowCorrect) || 0,
        bestCombo: Number(data.bestCombo) || 0,
        bossesDefeated: Number(data.bossesDefeated) || 0,
        updatedAt: data.updatedAt || new Date().toISOString()
      };
    }
  } catch (err) {
    console.warn('Fetch user flow stats note:', err);
  }

  return defaultStats;
}

/**
 * Persist permanent Flow answer results to Firestore (enforcing first-answer protection)
 */
export async function persistUserFlowAnswer(params: {
  userId: string;
  isFirstAnswer: boolean;
  isCorrect: boolean;
  currentCombo: number;
  isBoss?: boolean;
}): Promise<{ bestCombo: number; bossesDefeated: number }> {
  const { userId, isFirstAnswer, isCorrect, currentCombo, isBoss } = params;
  if (!userId || !isFirstAnswer) {
    return { bestCombo: 0, bossesDefeated: 0 };
  }

  try {
    const userRef = doc(db, 'users', userId);
    const userSnap = await getDoc(userRef);
    const existingData = userSnap.exists() ? userSnap.data() : {};
    const existingBest = Number(existingData.bestCombo) || 0;
    const existingBosses = Number(existingData.bossesDefeated) || 0;

    const newBestCombo = Math.max(existingBest, currentCombo);
    const newBossesDefeated = isBoss && isCorrect ? existingBosses + 1 : existingBosses;

    const updates: any = {
      totalFlowAnswers: increment(1),
      updatedAt: new Date().toISOString()
    };
    if (isCorrect) {
      updates.totalFlowCorrect = increment(1);
    }
    if (newBestCombo > existingBest) {
      updates.bestCombo = newBestCombo;
    }
    if (isBoss && isCorrect) {
      updates.bossesDefeated = increment(1);
    }

    await updateDoc(userRef, updates).catch(() => {});

    return {
      bestCombo: newBestCombo,
      bossesDefeated: newBossesDefeated
    };
  } catch (err) {
    console.warn('Persist user flow answer note:', err);
    return { bestCombo: currentCombo, bossesDefeated: 0 };
  }
}

/**
 * Check if a question qualifies as a Boss Question using REAL data:
 * minResponses: 20
 * correctRate <= 35%
 */
export function isBossQuestion(post: FlowPost, config: BossConfig = DEFAULT_BOSS_CONFIG): boolean {
  if (!post || (post.answerCount || 0) < config.minResponses) {
    return false;
  }
  const rate = (post.correctCount || 0) / post.answerCount;
  return rate <= config.maxCorrectRate;
}

/**
 * Get real accuracy percentage of a boss question
 */
export function getBossAccuracyPercent(post: FlowPost): number {
  if (!post.answerCount || post.answerCount === 0) return 0;
  return Math.round((post.correctCount / post.answerCount) * 100);
}

/**
 * Filter all eligible boss questions that have REAL statistics
 */
export function findEligibleBossQuestions(
  posts: FlowPost[],
  config: BossConfig = DEFAULT_BOSS_CONFIG
): FlowPost[] {
  return posts.filter((p) => p.status === 'active' && isBossQuestion(p, config));
}

/**
 * Check if post is saved by user
 */
export async function checkPostSaved(postId: string, userId?: string): Promise<boolean> {
  if (localUserSavedPostIds.has(postId)) return true;
  if (!userId) return false;

  try {
    const saveId = `save_${postId}_${userId}`;
    const snap = await getDoc(doc(db, 'flowSaved', saveId));
    if (snap.exists()) {
      localUserSavedPostIds.add(postId);
      return true;
    }
  } catch (err) {}

  return false;
}

/**
 * Toggle Save / Bookmark
 */
export async function toggleSaveFlowPost(
  postId: string,
  userId: string
): Promise<{ saved: boolean }> {
  const saveId = `save_${postId}_${userId}`;
  const isCurrentlySaved = localUserSavedPostIds.has(postId);

  if (isCurrentlySaved) {
    localUserSavedPostIds.delete(postId);
    try {
      await deleteDoc(doc(db, 'flowSaved', saveId));
      if (!postId.startsWith('qb_flow_')) {
        await updateDoc(doc(db, 'flowPosts', postId), {
          saveCount: increment(-1)
        }).catch(() => {});
      }
    } catch (e) {}
    return { saved: false };
  } else {
    localUserSavedPostIds.add(postId);
    try {
      const data: FlowSaved = {
        id: saveId,
        userId,
        postId,
        savedAt: new Date().toISOString()
      };
      await setDoc(doc(db, 'flowSaved', saveId), data);
      if (!postId.startsWith('qb_flow_')) {
        await updateDoc(doc(db, 'flowPosts', postId), {
          saveCount: increment(1)
        }).catch(() => {});
      }
    } catch (e) {}
    return { saved: true };
  }
}

/**
 * Toggle Like / Useful on post
 */
export async function toggleLikeFlowPost(
  postId: string,
  userId: string
): Promise<{ liked: boolean }> {
  const isLiked = localUserLikedPostIds.has(postId);

  if (isLiked) {
    localUserLikedPostIds.delete(postId);
    if (!postId.startsWith('qb_flow_')) {
      try {
        await updateDoc(doc(db, 'flowPosts', postId), {
          likeCount: increment(-1)
        }).catch(() => {});
      } catch (e) {}
    }
    return { liked: false };
  } else {
    localUserLikedPostIds.add(postId);
    if (!postId.startsWith('qb_flow_')) {
      try {
        await updateDoc(doc(db, 'flowPosts', postId), {
          likeCount: increment(1)
        }).catch(() => {});
      } catch (e) {}
    }
    return { liked: true };
  }
}

/**
 * Toggle Hard / 😈 Қиын on post
 */
export async function toggleHardFlowPost(
  postId: string,
  userId: string
): Promise<{ hard: boolean }> {
  const hardKey = `hard_${postId}`;
  const isHard = localUserLikedPostIds.has(hardKey);

  if (isHard) {
    localUserLikedPostIds.delete(hardKey);
    if (!postId.startsWith('qb_flow_')) {
      try {
        await updateDoc(doc(db, 'flowPosts', postId), {
          hardCount: increment(-1)
        }).catch(() => {});
      } catch (e) {}
    }
    return { hard: false };
  } else {
    localUserLikedPostIds.add(hardKey);
    if (!postId.startsWith('qb_flow_')) {
      try {
        await updateDoc(doc(db, 'flowPosts', postId), {
          hardCount: increment(1)
        }).catch(() => {});
      } catch (e) {}
    }
    return { hard: true };
  }
}

/**
 * Safe recursive sanitizer that strips all undefined values from objects and arrays.
 * Guarantees Firestore never throws: "Function setDoc() called with invalid data. Unsupported field value: undefined".
 * - Omits keys whose values are `undefined`.
 * - Preserves nulls, 0, false, empty strings, and arrays.
 * - Recursively sanitizes nested objects and array items.
 */
export function removeUndefined<T>(data: T): T {
  if (data === null || data === undefined) {
    return data;
  }

  if (Array.isArray(data)) {
    return data
      .filter((item) => item !== undefined)
      .map((item) => removeUndefined(item)) as unknown as T;
  }

  if (typeof data === 'object') {
    const cleaned: Record<string, any> = {};
    for (const [key, value] of Object.entries(data as Record<string, any>)) {
      if (value !== undefined) {
        cleaned[key] = removeUndefined(value);
      }
    }
    return cleaned as T;
  }

  return data;
}

/**
 * Create a new Post (supports 5 safe educational types: test, problem, true_false, find_mistake, ask)
 */
export async function createFlowPost(data: {
  authorId: string;
  authorName: string;
  authorUsername?: string;
  authorAvatar: string;
  authorBio?: string | null;
  type?: 'test' | 'problem' | 'true_false' | 'find_mistake' | 'ask' | 'question' | 'fact';
  subjectId: 'math' | 'history' | 'djt' | 'general';
  subjectName: string;
  topicId?: string | null;
  topicName?: string | null;
  questionText: string;
  options?: { id: 'A' | 'B' | 'C' | 'D'; text: string }[];
  correctAnswer?: 'A' | 'B' | 'C' | 'D' | string | null;
  explanation?: string | null;
  problemSolution?: string | null;
  musicTrackId?: string | null;
  imageUrl?: string | null;
  caption?: string | null;
  sourceQuestionId?: string | null;
  bestAnswerId?: string | null;
  remixParentId?: string | null;
  acceptedAnswerCommentId?: string | null;
  tags?: string[];
  visibility?: FlowVisibility;
  squadId?: string | null;
  squadName?: string | null;
}): Promise<{ success: boolean; post?: FlowPost; error?: string }> {
  let postType = data.type || 'test';
  if ((postType as any) === 'question') postType = 'test';
  if ((postType as any) === 'fact') postType = 'true_false';

  if (!data.questionText.trim()) {
    return { success: false, error: 'Мәтін бос болмауы керек.' };
  }

  // Rate Limiting: max 5 posts per hour per user
  const now = Date.now();
  const rateLimitKey = `squad_flow_rate_${data.authorId}`;
  let recentTimestamps: number[] = [];
  try {
    const raw = localStorage.getItem(rateLimitKey);
    if (raw) {
      recentTimestamps = JSON.parse(raw).filter((ts: number) => now - ts < 60 * 60 * 1000);
    }
  } catch (e) {}

  if (recentTimestamps.length >= 5) {
    return {
      success: false,
      error: 'Жариялау шегі: 1 сағатта ең көбі 5 жазба жариялай аласыз. Біраздан соң қайталаңыз.'
    };
  }

  let finalOptions = data.options || [];
  let finalCorrectAnswer = data.correctAnswer || 'A';

  if (postType === 'test') {
    if (!finalOptions || finalOptions.length !== 4) {
      return { success: false, error: 'Тестке 4 нұсқа (A, B, C, D) жазылуы қажет.' };
    }
    const emptyOpt = finalOptions.find((o) => !o.text.trim());
    if (emptyOpt) {
      return { success: false, error: 'Барлық 4 нұсқаны толық жазыңыз.' };
    }
  } else if (postType === 'true_false') {
    // True / False: Дұрыс (A) немесе Қате (B)
    finalOptions = [
      { id: 'A', text: 'Дұрыс' },
      { id: 'B', text: 'Қате' }
    ];
    if (!['A', 'B'].includes(finalCorrectAnswer)) {
      finalCorrectAnswer = 'A';
    }
  } else if (postType === 'find_mistake') {
    // Find Mistake: options representing which step / part has error
    if (!finalOptions || finalOptions.length === 0) {
      finalOptions = [
        { id: 'A', text: '1-қадамда қате бар' },
        { id: 'B', text: '2-қадамда қате бар' },
        { id: 'C', text: '3-қадамда қате бар' },
        { id: 'D', text: 'Қате жоқ (Барлығы дұрыс)' }
      ];
    }
  } else if (postType === 'problem') {
    // Interactive problem: solution hidden behind button
    if (!finalOptions || finalOptions.length === 0) {
      finalOptions = [
        { id: 'A', text: 'Шешімін қарау' },
        { id: 'B', text: 'Талқылау' }
      ];
    }
  } else if (postType === 'ask') {
    // Ask community: no required correct answer, responses answered in comments
    finalOptions = [];
    finalCorrectAnswer = '';
  }

  const cleanUsername =
    data.authorUsername ||
    `@${data.authorName.toLowerCase().replace(/[^a-z0-9_]/g, '') || 'student'}`;

  let authorIsVerified = false;
  let authorVerificationType: 'founder' | 'official' | 'admin' | 'creator' | undefined = undefined;

  try {
    const authorDoc = await getDoc(doc(db, 'users', data.authorId));
    if (authorDoc.exists()) {
      const aData = authorDoc.data();
      if (aData.email === FOUNDER_EMAIL || data.authorId === 'founder_ali' || (aData.isVerified && aData.verificationType === 'founder')) {
        authorIsVerified = true;
        authorVerificationType = 'founder';
      } else if (aData.isVerified) {
        authorIsVerified = true;
        authorVerificationType = aData.verificationType || 'official';
      }
    }
  } catch (e) {}

  const id = `post_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

  // Safe image URL handling: never undefined, stores string if present, null if not
  const cleanedImageUrl =
    data.imageUrl && typeof data.imageUrl === 'string' && data.imageUrl.trim()
      ? data.imageUrl.trim()
      : null;

  const rawPost: Record<string, any> = {
    id,
    authorId: data.authorId,
    authorName: data.authorName,
    authorUsername: cleanUsername,
    authorAvatar: data.authorAvatar || '🐺',
    authorBio: data.authorBio?.trim() || null,
    authorIsVerified,
    authorVerificationType: authorVerificationType || null,
    type: postType,
    subjectId: data.subjectId,
    subjectName: data.subjectName,
    topicId: data.topicId || 'general',
    topicName: data.topicName || 'Жалпы тақырып',
    questionText: data.questionText.trim(),
    options: finalOptions,
    correctAnswer: finalCorrectAnswer as any,
    explanation: data.explanation?.trim() || 'Түсіндірме қосылмаған.',
    problemSolution: data.problemSolution?.trim() || null,
    musicTrackId: data.musicTrackId || 'squad_lofi_focus',
    imageUrl: cleanedImageUrl,
    caption: (data as any).caption?.trim() || null,
    sourceQuestionId: (data as any).sourceQuestionId || null,
    bestAnswerId: (data as any).bestAnswerId || null,
    remixParentId: (data as any).remixParentId || null,
    acceptedAnswerCommentId: (data as any).acceptedAnswerCommentId || null,
    tags: Array.isArray(data.tags) ? data.tags : [],
    visibility: data.visibility || 'public',
    squadId: data.squadId || null,
    squadName: data.squadName || null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    status: 'published',
    sourceType: 'user_post',
    answerCount: 0,
    correctCount: 0,
    optionCounts: { A: 0, B: 0, C: 0, D: 0 },
    likeCount: 0,
    hardCount: 0,
    saveCount: 0,
    commentCount: 0
  };

  // Safe sanitization: removes any undefined fields
  const newPost = removeUndefined(rawPost) as FlowPost;

  try {
    await setDoc(doc(db, 'flowPosts', id), newPost);

    // Save to rate limiting
    recentTimestamps.push(now);
    try {
      localStorage.setItem(rateLimitKey, JSON.stringify(recentTimestamps));
    } catch (e) {}

    return { success: true, post: newPost };
  } catch (err: any) {
    console.error('Create flow post error:', err);
    return { success: false, error: err.message || 'Жариялау сәтсіз аяқталды.' };
  }
}

/**
 * Ask Community: Author marks ONE comment as accepted best answer
 */
export async function markAcceptedBestAnswer(
  postId: string,
  commentId: string,
  currentUserId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const postRef = doc(db, 'flowPosts', postId);
    const postSnap = await getDoc(postRef);
    if (!postSnap.exists()) {
      return { success: false, error: 'Жазба табылмады.' };
    }
    const postData = postSnap.data() as FlowPost;
    if (postData.authorId !== currentUserId) {
      return { success: false, error: 'Тек сұрақ авторы ғана ең пайдалы жауапты белгілей алады.' };
    }

    await updateDoc(postRef, {
      acceptedAnswerCommentId: commentId,
      updatedAt: new Date().toISOString()
    });

    const commentRef = doc(db, 'flowComments', commentId);
    await updateDoc(commentRef, {
      isAcceptedBestAnswer: true,
      updatedAt: new Date().toISOString()
    });

    return { success: true };
  } catch (e: any) {
    return { success: false, error: e?.message || 'Белгілеу орындалмады' };
  }
}

/**
 * Comments: Fetch comments for a post
 */
export async function fetchFlowComments(postId: string): Promise<FlowComment[]> {
  try {
    const q = query(
      collection(db, 'flowComments'),
      where('postId', '==', postId),
      where('status', '==', 'active')
    );
    const snap = await getDocs(q);
    const comments: FlowComment[] = [];
    snap.forEach((d) => {
      comments.push({ id: d.id, ...(d.data() as Omit<FlowComment, 'id'>) });
    });
    // Sort: most useful first, then recent
    comments.sort((a, b) => {
      if (b.usefulCount !== a.usefulCount) {
        return b.usefulCount - a.usefulCount;
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
    return comments;
  } catch (err) {
    console.warn('Fetch comments note:', err);
    return [];
  }
}

/**
 * Comments: Add comment with commentType
 */
export async function addFlowComment(params: {
  postId: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  text: string;
  commentType?: 'comment' | 'explanation' | 'question';
}): Promise<FlowComment> {
  const { postId, authorId, authorName, authorAvatar, text, commentType = 'comment' } = params;
  const id = `comm_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
  const comment: FlowComment = {
    id,
    postId,
    authorId,
    authorName,
    authorAvatar,
    text: text.trim(),
    commentType,
    usefulCount: 0,
    usefulUserIds: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    status: 'active'
  };

  try {
    await setDoc(doc(db, 'flowComments', id), removeUndefined(comment));
    if (!postId.startsWith('qb_flow_')) {
      await updateDoc(doc(db, 'flowPosts', postId), {
        commentCount: increment(1)
      }).catch(() => {});
    }
  } catch (err) {
    console.warn('Add comment note:', err);
  }

  return comment;
}

// ==========================================
// SQUAD FLOW V5: USER PROFILES & VERIFICATION SYSTEM
// ==========================================

export const FOUNDER_EMAIL = 'dalelhanali517@gmail.com';

export const RESERVED_USERNAMES = [
  'admin',
  'administrator',
  'ubtsquad',
  'ubt_squad',
  'official',
  'support',
  'system',
  'founder',
  'squad',
  'squad_admin',
  'official_squad',
  'dalelkhan',
  'ubt'
];

/**
 * Validate a candidate username
 * Rules:
 * - 3 to 24 chars
 * - letters, numbers, underscore only
 * - no spaces
 * - reserved official usernames forbidden unless admin
 */
export function validateUsername(
  rawUsername: string,
  isAdmin = false
): { valid: boolean; error?: string; cleanUsername: string } {
  let clean = rawUsername.trim().toLowerCase();
  if (clean.startsWith('@')) {
    clean = clean.substring(1);
  }

  if (clean.length < 3) {
    return { valid: false, error: 'Username кемінде 3 таңбадан тұруы тиіс.', cleanUsername: clean };
  }
  if (clean.length > 24) {
    return { valid: false, error: 'Username 24 таңбадан аспауы тиіс.', cleanUsername: clean };
  }
  if (!/^[a-zA-Z0-9_]+$/.test(clean)) {
    return {
      valid: false,
      error: 'Тек латын әріптері, сандар және «_» белгісі рұқсат етілген (бос орынсыз).',
      cleanUsername: clean
    };
  }

  if (RESERVED_USERNAMES.includes(clean) && !isAdmin) {
    return {
      valid: false,
      error: 'Бұл username ресми аккаунттар үшін сақталған.',
      cleanUsername: clean
    };
  }

  return { valid: true, cleanUsername: clean };
}

/**
 * Check if username is available in Firestore
 */
export async function checkUsernameAvailableInDb(
  cleanUsername: string,
  currentUserId: string
): Promise<{ available: boolean; error?: string }> {
  try {
    const userDocRef = doc(db, 'usernames', cleanUsername);
    const snap = await getDoc(userDocRef);
    if (snap.exists()) {
      const data = snap.data();
      if (data.userId && data.userId !== currentUserId) {
        return { available: false, error: 'Бұл username бос емес. Басқасын таңдаңыз.' };
      }
    }

    // Additional check in users collection
    const usersQ = query(
      collection(db, 'users'),
      where('username', '==', cleanUsername),
      firestoreLimit(1)
    );
    const usersSnap = await getDocs(usersQ);
    if (!usersSnap.empty) {
      const docU = usersSnap.docs[0];
      if (docU.id !== currentUserId) {
        return { available: false, error: 'Бұл username бос емес.' };
      }
    }

    return { available: true };
  } catch (err) {
    console.warn('Username availability check note:', err);
    return { available: true };
  }
}

/**
 * Validate and compress avatar image client-side to high quality compact data URI (max 256x256)
 */
export async function validateAndCompressAvatar(file: File): Promise<{
  valid: boolean;
  dataUrl?: string;
  error?: string;
}> {
  if (!file) {
    return { valid: false, error: 'Файл таңдалмады.' };
  }
  if (!file.type.startsWith('image/')) {
    return { valid: false, error: 'Тек сурет файлдары рұқсат етілген (JPEG, PNG, WebP).' };
  }
  // 2MB size limit
  if (file.size > 2 * 1024 * 1024) {
    return { valid: false, error: 'Сурет көлемі 2MB-тан аспауы тиіс.' };
  }

  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onerror = () => resolve({ valid: false, error: 'Суретті оқу мүмкін болмады.' });
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => resolve({ valid: false, error: 'Сурет деректері жарамсыз.' });
      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          const maxDim = 256;
          let width = img.width;
          let height = img.height;

          // Center crop to 1:1 square
          const minDim = Math.min(width, height);
          const startX = (width - minDim) / 2;
          const startY = (height - minDim) / 2;

          canvas.width = Math.min(maxDim, minDim);
          canvas.height = Math.min(maxDim, minDim);

          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve({ valid: true, dataUrl: reader.result as string });
            return;
          }

          ctx.drawImage(img, startX, startY, minDim, minDim, 0, 0, canvas.width, canvas.height);
          const compressed = canvas.toDataURL('image/jpeg', 0.85);
          resolve({ valid: true, dataUrl: compressed });
        } catch (e) {
          resolve({ valid: true, dataUrl: reader.result as string });
        }
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Save / Update User Profile
 * Strictly forbids modifying isVerified or verificationType by normal users
 */
export async function saveUserProfile(params: {
  userId: string;
  displayName: string;
  username: string;
  avatar: string;
  bio: string;
  selectedSubjects: string[];
  isAdmin?: boolean;
}): Promise<{ success: boolean; error?: string; cleanUsername?: string }> {
  const { userId, displayName, username, avatar, bio, selectedSubjects, isAdmin = false } = params;

  if (!userId) {
    return { success: false, error: 'Авторизацияланған қолданушы табылмады.' };
  }

  if (!displayName.trim()) {
    return { success: false, error: 'Аты-жөніңізді енгізіңіз.' };
  }

  // 1. Validate username format & reserved words
  const val = validateUsername(username, isAdmin);
  if (!val.valid) {
    return { success: false, error: val.error };
  }
  const cleanUsername = val.cleanUsername;

  // 2. Check uniqueness in database
  const avail = await checkUsernameAvailableInDb(cleanUsername, userId);
  if (!avail.available) {
    return { success: false, error: avail.error };
  }

  try {
    const userRef = doc(db, 'users', userId);
    const userSnap = await getDoc(userRef);
    const existing = userSnap.exists() ? userSnap.data() : {};
    const oldUsername = existing.username;

    // Normal users must NOT be able to modify isVerified or verificationType!
    const updates: any = {
      displayName: displayName.trim(),
      username: cleanUsername,
      avatar: avatar.trim() || '🐺',
      bio: bio.trim(),
      statusText: bio.trim() || existing.statusText || 'ҰБТ-ға дайындық үстінде',
      selectedSubjects: selectedSubjects || [],
      updatedAt: new Date().toISOString()
    };

    await updateDoc(userRef, updates);

    // Reserve new username document
    const usernameDocRef = doc(db, 'usernames', cleanUsername);
    await setDoc(usernameDocRef, {
      username: cleanUsername,
      userId,
      updatedAt: new Date().toISOString()
    });

    // Delete old reservation if username changed
    if (oldUsername && oldUsername !== cleanUsername) {
      try {
        await deleteDoc(doc(db, 'usernames', oldUsername));
      } catch (e) {}
    }

    return { success: true, cleanUsername };
  } catch (err: any) {
    console.error('Save user profile error:', err);
    return { success: false, error: err.message || 'Профильді сақтау сәтсіз аяқталды.' };
  }
}

/**
 * Admin: Fetch verified accounts list
 */
export async function fetchVerifiedAccounts(): Promise<CreatorProfileData[]> {
  try {
    const q = query(collection(db, 'users'), where('isVerified', '==', true));
    const snap = await getDocs(q);
    const verifiedList: CreatorProfileData[] = [];

    snap.forEach((d) => {
      const u = d.data();
      verifiedList.push({
        userId: d.id,
        displayName: u.displayName || u.name || 'Студент',
        username: u.username ? `@${u.username}` : `@${(u.displayName || 'user').toLowerCase().replace(/[^a-z0-9]/g, '')}`,
        avatar: u.avatar || '🐺',
        bio: u.bio || u.statusText || '',
        subjects: u.selectedSubjects || [],
        followersCount: 0,
        followingCount: 0,
        publishedCount: 0,
        totalSolvedCount: 0,
        usefulVotesCount: 0,
        isVerified: true,
        verificationType: u.verificationType || 'official',
        verifiedAt: u.verifiedAt,
        verifiedBy: u.verifiedBy
      });
    });

    return verifiedList;
  } catch (err) {
    console.warn('Fetch verified accounts note:', err);
    return [];
  }
}

/**
 * Admin: Grant, modify or remove verification for an account
 */
export async function setAccountVerification(params: {
  targetUserId: string;
  isVerified: boolean;
  verificationType?: 'founder' | 'official' | 'teacher' | 'creator' | 'admin';
  adminIdentifier: string;
}): Promise<{ success: boolean; error?: string }> {
  const { targetUserId, isVerified, verificationType = 'official', adminIdentifier } = params;
  try {
    const userRef = doc(db, 'users', targetUserId);
    const updates: any = {
      isVerified,
      verificationType: isVerified ? verificationType : null,
      verifiedAt: isVerified ? new Date().toISOString() : null,
      verifiedBy: isVerified ? adminIdentifier : null,
      updatedAt: new Date().toISOString()
    };
    await updateDoc(userRef, updates);
    return { success: true };
  } catch (e: any) {
    return { success: false, error: e.message || 'Растауды өзгерту орындалмады' };
  }
}

/**
 * Check if followerId is following followingId
 */
export async function checkIsFollowing(followerId: string, followingId: string): Promise<boolean> {
  const currentAuthUid = auth.currentUser?.uid;
  const effectiveFollowerId = currentAuthUid || followerId;
  if (!effectiveFollowerId || !followingId || effectiveFollowerId === followingId) return false;

  let canonicalFollowingId = followingId.trim();
  if (canonicalFollowingId.startsWith('@') || (!canonicalFollowingId.includes('-') && canonicalFollowingId.length < 25)) {
    const cleanUser = canonicalFollowingId.replace(/^@/, '').toLowerCase();
    try {
      const uResSnap = await getDoc(doc(db, 'usernames', cleanUser));
      if (uResSnap.exists() && uResSnap.data().userId) {
        canonicalFollowingId = uResSnap.data().userId;
      }
    } catch (e) {}
  }

  try {
    const followId = `${effectiveFollowerId}_${canonicalFollowingId}`;
    const snap = await getDoc(doc(db, 'flowFollows', followId));
    return snap.exists();
  } catch (e) {
    console.warn('checkIsFollowing error:', e);
    return false;
  }
}

/**
 * Toggle follow / unfollow creator
 * Writes to flowFollows collection with document ID: {currentUserUid}_{creatorUid}
 * Fields: id, followerId, followingId, createdAt
 */
export async function toggleFollowCreator(
  followerId: string,
  followingId: string
): Promise<{ isFollowing: boolean }> {
  const currentAuthUid = auth.currentUser?.uid;
  const effectiveFollowerId = currentAuthUid || followerId;

  if (!effectiveFollowerId || !followingId) {
    console.warn('FOLLOW_ERROR: Missing follower or creator ID', { followerId, followingId });
    throw new Error('Жарамсыз пайдаланушы немесе автор ID');
  }

  // Resolve followingId if username was passed
  let canonicalFollowingId = followingId.trim();
  if (canonicalFollowingId.startsWith('@') || (!canonicalFollowingId.includes('-') && canonicalFollowingId.length < 25)) {
    const cleanUser = canonicalFollowingId.replace(/^@/, '').toLowerCase();
    try {
      const uResSnap = await getDoc(doc(db, 'usernames', cleanUser));
      if (uResSnap.exists() && uResSnap.data().userId) {
        canonicalFollowingId = uResSnap.data().userId;
      } else {
        const qUsers = query(collection(db, 'users'), where('username', '==', cleanUser), firestoreLimit(1));
        const qSnap = await getDocs(qUsers);
        if (!qSnap.empty) {
          canonicalFollowingId = qSnap.docs[0].id;
        }
      }
    } catch (e) {}
  }

  // Do not follow yourself
  if (effectiveFollowerId === canonicalFollowingId) {
    console.warn('FOLLOW_ERROR: Cannot follow yourself', { effectiveFollowerId, canonicalFollowingId });
    throw new Error('Өз парақшаңызға жазыла алмайсыз');
  }

  const followId = `${effectiveFollowerId}_${canonicalFollowingId}`;
  const ref = doc(db, 'flowFollows', followId);

  // DEBUG LOGGING: FOLLOW_CLICK per Requirement 8
  console.log('FOLLOW_CLICK', {
    currentUserUid: effectiveFollowerId,
    creatorUid: canonicalFollowingId,
    followDocumentId: followId
  });

  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      await deleteDoc(ref);
      console.log('FOLLOW_SUCCESS', {
        currentUserUid: effectiveFollowerId,
        creatorUid: canonicalFollowingId,
        followDocumentId: followId,
        action: 'unfollowed',
        isFollowing: false
      });
      return { isFollowing: false };
    } else {
      const followData = {
        id: followId,
        followerId: effectiveFollowerId,
        followingId: canonicalFollowingId,
        createdAt: new Date().toISOString()
      };
      await setDoc(ref, followData);
      console.log('FOLLOW_SUCCESS', {
        currentUserUid: effectiveFollowerId,
        creatorUid: canonicalFollowingId,
        followDocumentId: followId,
        action: 'followed',
        isFollowing: true
      });
      return { isFollowing: true };
    }
  } catch (err: any) {
    console.error('FOLLOW_ERROR', err);
    throw err;
  }
}

/**
 * Fetch creator public profile data (Zero privacy leakage: never exposes email, UID, phone or private groups)
 * Supports lookup by userId or by username (e.g. "ali" or "@ali")
 */
export async function fetchCreatorProfile(
  creatorIdOrUsername: string,
  viewerId?: string
): Promise<CreatorProfileData | null> {
  if (!creatorIdOrUsername) return null;

  try {
    let targetUid = creatorIdOrUsername.trim();
    let userSnap = null;

    // Check if directly a user ID in the users collection
    if (!targetUid.startsWith('@')) {
      const directDoc = await getDoc(doc(db, 'users', targetUid));
      if (directDoc.exists()) {
        userSnap = directDoc;
        targetUid = directDoc.id;
      }
    }

    // If not found as direct user ID, look up by username
    if (!userSnap) {
      const cleanUser = targetUid.replace(/^@/, '').toLowerCase();
      // Look up in usernames collection
      const uResSnap = await getDoc(doc(db, 'usernames', cleanUser));
      if (uResSnap.exists() && uResSnap.data().userId) {
        targetUid = uResSnap.data().userId;
        userSnap = await getDoc(doc(db, 'users', targetUid));
      } else {
        // Query users collection by username field
        const qUsers = query(collection(db, 'users'), where('username', '==', cleanUser), firestoreLimit(1));
        const qSnap = await getDocs(qUsers);
        if (!qSnap.empty) {
          targetUid = qSnap.docs[0].id;
          userSnap = qSnap.docs[0];
        }
      }
    }

    if (!userSnap) {
      userSnap = await getDoc(doc(db, 'users', targetUid));
    }

    // Default student identity
    let name = 'Студент';
    let avatar = '🐺';
    let bio = 'ҰБТ-ға бірге дайындалайық ⚡';
    let rawUsername = '';
    let subjects: string[] = ['Математикалық сауаттылық', 'Қазақстан тарихы'];
    let isVerified = false;
    let verificationType: 'founder' | 'official' | 'admin' | 'creator' | undefined = undefined;
    let verifiedAt: string | undefined = undefined;
    let xp = 0;
    let bestCombo = 0;
    let createdAt = '2026-01-01T00:00:00Z';

    if (userSnap && userSnap.exists()) {
      const uData = userSnap.data();
      name = uData.displayName || uData.name || name;
      avatar = uData.avatar || avatar;
      bio = uData.bio || uData.statusText || bio;
      rawUsername = uData.username || '';
      subjects = uData.selectedSubjects || subjects;
      xp = Number(uData.xp) || 0;
      bestCombo = Number(uData.bestCombo) || 0;
      createdAt = uData.createdAt || createdAt;

      // Official founder check: authenticated email or explicit founder verification in DB
      if (uData.email === FOUNDER_EMAIL || targetUid === 'founder_ali' || (uData.isVerified && uData.verificationType === 'founder')) {
        isVerified = true;
        verificationType = 'founder';
        name = uData.displayName || 'Ali Dalelkhan';
        if (!rawUsername) rawUsername = 'ali';
      } else if (uData.isVerified) {
        isVerified = true;
        verificationType = uData.verificationType || 'official';
        verifiedAt = uData.verifiedAt;
      }
    }

    const cleanUsername = rawUsername
      ? `@${rawUsername.toLowerCase().replace(/[^a-z0-9_]/g, '')}`
      : `@${name.toLowerCase().replace(/[^a-z0-9_]/g, '') || 'creator'}`;

    // 2. Real counts from flowFollows
    const followersSnap = await getDocs(
      query(collection(db, 'flowFollows'), where('followingId', '==', targetUid))
    );
    const followingSnap = await getDocs(
      query(collection(db, 'flowFollows'), where('followerId', '==', targetUid))
    );

    // 3. Published posts from flowPosts (public only)
    const postsSnap = await getDocs(
      query(
        collection(db, 'flowPosts'),
        where('authorId', '==', targetUid),
        where('visibility', '==', 'public')
      )
    );

    let publishedCount = 0;
    let totalSolvedCount = 0;
    let usefulVotesCount = 0;
    const subjectsSet = new Set<string>(subjects);

    postsSnap.forEach((d) => {
      const p = d.data();
      if (p.status !== 'deleted' && p.status !== 'hidden') {
        publishedCount += 1;
        totalSolvedCount += Number(p.answerCount) || 0;
        usefulVotesCount += Number(p.likeCount) || 0;
        if (p.subjectName) subjectsSet.add(p.subjectName);
      }
    });

    // 4. Viewer follow status
    let isFollowing = false;
    if (viewerId && viewerId !== targetUid) {
      isFollowing = await checkIsFollowing(viewerId, targetUid);
    }

    // 5. Creator reputation deterministic score (useful votes * 3 + posts * 5 + solved answers * 1)
    const creatorReputation = usefulVotesCount * 3 + publishedCount * 5 + totalSolvedCount;

    return {
      userId: targetUid,
      displayName: name,
      username: cleanUsername,
      avatar,
      bio,
      subjects: Array.from(subjectsSet),
      followersCount: followersSnap.size,
      followingCount: followingSnap.size,
      publishedCount,
      totalSolvedCount,
      usefulVotesCount,
      isFollowing,
      isVerified,
      verificationType,
      verifiedAt,
      xp,
      bestCombo,
      creatorReputation,
      createdAt
    };
  } catch (err) {
    console.warn('Fetch creator profile note:', err);
    return null;
  }
}

/**
 * Fetch posts for a creator's profile tabs
 * Private posts never appear!
 */
export async function fetchCreatorPosts(
  creatorId: string,
  tab: 'posts' | 'useful' | 'saved',
  viewerId?: string
): Promise<FlowPost[]> {
  try {
    let targetAuthorId = creatorId.trim();
    if (targetAuthorId.startsWith('@') || (!targetAuthorId.includes('-') && targetAuthorId.length < 25)) {
      const cleanUser = targetAuthorId.replace(/^@/, '').toLowerCase();
      try {
        const uResSnap = await getDoc(doc(db, 'usernames', cleanUser));
        if (uResSnap.exists() && uResSnap.data().userId) {
          targetAuthorId = uResSnap.data().userId;
        } else {
          const qUsers = query(collection(db, 'users'), where('username', '==', cleanUser), firestoreLimit(1));
          const qSnap = await getDocs(qUsers);
          if (!qSnap.empty) {
            targetAuthorId = qSnap.docs[0].id;
          }
        }
      } catch (e) {}
    }

    if (tab === 'saved') {
      // Saved posts are strictly private to the viewer
      if (!viewerId || (viewerId !== creatorId && viewerId !== targetAuthorId)) {
        return [];
      }
      const savedRes = await fetchFlowPosts({ tab: 'saved', currentUserId: viewerId });
      return savedRes.posts;
    }

    const postsRef = collection(db, 'flowPosts');
    // Public only query
    const q = query(
      postsRef,
      where('authorId', '==', targetAuthorId),
      where('visibility', '==', 'public')
    );
    const snap = await getDocs(q);
    const list: FlowPost[] = [];
    snap.forEach((d) => {
      const data = d.data() as FlowPost;
      if (data.status !== 'deleted' && data.status !== 'hidden') {
        list.push({ ...data, id: d.id });
      }
    });

    if (tab === 'useful') {
      // Sort by likeCount descending
      list.sort((a, b) => (b.likeCount || 0) - (a.likeCount || 0));
    } else {
      list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }

    return list;
  } catch (e) {
    return [];
  }
}

/**
 * Fetch followers list for a user/creator
 */
export async function fetchFollowersList(
  targetUserId: string,
  viewerId?: string
): Promise<CreatorProfileData[]> {
  try {
    let canonicalUid = targetUserId.trim();
    if (canonicalUid.startsWith('@') || (!canonicalUid.includes('-') && canonicalUid.length < 25)) {
      const cleanUser = canonicalUid.replace(/^@/, '').toLowerCase();
      try {
        const uResSnap = await getDoc(doc(db, 'usernames', cleanUser));
        if (uResSnap.exists() && uResSnap.data().userId) {
          canonicalUid = uResSnap.data().userId;
        } else {
          const qUsers = query(collection(db, 'users'), where('username', '==', cleanUser), firestoreLimit(1));
          const qSnap = await getDocs(qUsers);
          if (!qSnap.empty) {
            canonicalUid = qSnap.docs[0].id;
          }
        }
      } catch (e) {}
    }

    const q = query(
      collection(db, 'flowFollows'),
      where('followingId', '==', canonicalUid)
    );
    const snap = await getDocs(q);
    const followerIds: string[] = [];
    snap.forEach((d) => {
      const data = d.data();
      if (data.followerId) followerIds.push(data.followerId);
    });

    const profiles: CreatorProfileData[] = [];
    for (const fId of followerIds) {
      const profile = await fetchCreatorProfile(fId, viewerId);
      if (profile) profiles.push(profile);
    }
    return profiles;
  } catch (err) {
    console.warn('Fetch followers list note:', err);
    return [];
  }
}

/**
 * Fetch following list for a user/creator
 */
export async function fetchFollowingList(
  targetUserId: string,
  viewerId?: string
): Promise<CreatorProfileData[]> {
  try {
    let canonicalUid = targetUserId.trim();
    if (canonicalUid.startsWith('@') || (!canonicalUid.includes('-') && canonicalUid.length < 25)) {
      const cleanUser = canonicalUid.replace(/^@/, '').toLowerCase();
      try {
        const uResSnap = await getDoc(doc(db, 'usernames', cleanUser));
        if (uResSnap.exists() && uResSnap.data().userId) {
          canonicalUid = uResSnap.data().userId;
        } else {
          const qUsers = query(collection(db, 'users'), where('username', '==', cleanUser), firestoreLimit(1));
          const qSnap = await getDocs(qUsers);
          if (!qSnap.empty) {
            canonicalUid = qSnap.docs[0].id;
          }
        }
      } catch (e) {}
    }

    const q = query(
      collection(db, 'flowFollows'),
      where('followerId', '==', canonicalUid)
    );
    const snap = await getDocs(q);
    const followingIds: string[] = [];
    snap.forEach((d) => {
      const data = d.data();
      if (data.followingId) followingIds.push(data.followingId);
    });

    const profiles: CreatorProfileData[] = [];
    for (const fId of followingIds) {
      const profile = await fetchCreatorProfile(fId, viewerId);
      if (profile) profiles.push(profile);
    }
    return profiles;
  } catch (err) {
    console.warn('Fetch following list note:', err);
    return [];
  }
}

/**
 * Admin: Search users for verification
 */
export async function searchUsersForVerification(
  searchTerm: string
): Promise<CreatorProfileData[]> {
  const term = searchTerm.trim().toLowerCase().replace(/^@/, '');
  if (!term) return [];
  try {
    const usersSnap = await getDocs(collection(db, 'users'));
    const results: CreatorProfileData[] = [];
    usersSnap.forEach((d) => {
      const u = d.data();
      const uName = (u.displayName || u.name || '').toLowerCase();
      const uUsername = (u.username || '').toLowerCase();
      const uEmail = (u.email || '').toLowerCase();
      if (
        uName.includes(term) ||
        uUsername.includes(term) ||
        uEmail.includes(term) ||
        d.id.toLowerCase().includes(term)
      ) {
        results.push({
          userId: d.id,
          displayName: u.displayName || u.name || 'Студент',
          username: u.username
            ? `@${u.username}`
            : `@${(u.displayName || 'user').toLowerCase().replace(/[^a-z0-9_]/g, '')}`,
          avatar: u.avatar || '🐺',
          bio: u.bio || u.statusText || '',
          subjects: u.selectedSubjects || [],
          followersCount: 0,
          followingCount: 0,
          publishedCount: 0,
          totalSolvedCount: 0,
          usefulVotesCount: 0,
          isVerified: !!u.isVerified,
          verificationType: u.verificationType || undefined,
          verifiedAt: u.verifiedAt,
          verifiedBy: u.verifiedBy
        });
      }
    });
    return results.slice(0, 15);
  } catch (e) {
    return [];
  }
}

// ==========================================
// DIRECT QUESTION CHALLENGE TO FRIEND (V3)
// ==========================================

/**
 * Send a Flow Question Challenge to a Friend (references existing postId)
 */
export async function sendQuestionChallengeToFriend(params: {
  postId: string;
  postQuestionSnippet: string;
  subjectName: string;
  fromUserId: string;
  fromUserName: string;
  fromUserAvatar: string;
  toUserId: string;
  toUserName: string;
  message?: string;
}): Promise<boolean> {
  const challengeId = `chall_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
  const challenge: FlowChallenge = {
    id: challengeId,
    postId: params.postId,
    postQuestionSnippet: params.postQuestionSnippet,
    subjectName: params.subjectName,
    fromUserId: params.fromUserId,
    fromUserName: params.fromUserName,
    fromUserAvatar: params.fromUserAvatar,
    toUserId: params.toUserId,
    toUserName: params.toUserName,
    message: params.message || 'Сен бұны шығара аласың ба? 😈',
    status: 'pending',
    createdAt: new Date().toISOString()
  };

  try {
    await setDoc(doc(db, 'flowChallenges', challengeId), challenge);
    return true;
  } catch (err) {
    console.warn('Send challenge note:', err);
    return false;
  }
}

/**
 * Fetch incoming question challenges for a user
 */
export async function fetchIncomingChallenges(userId: string): Promise<FlowChallenge[]> {
  if (!userId) return [];
  try {
    const q = query(
      collection(db, 'flowChallenges'),
      where('toUserId', '==', userId),
      where('status', '==', 'pending')
    );
    const snap = await getDocs(q);
    const list: FlowChallenge[] = [];
    snap.forEach((d) => {
      list.push({ id: d.id, ...(d.data() as Omit<FlowChallenge, 'id'>) });
    });
    list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    return list;
  } catch (e) {
    return [];
  }
}

/**
 * Mark challenge resolved
 */
export async function resolveFlowChallenge(challengeId: string): Promise<boolean> {
  try {
    await updateDoc(doc(db, 'flowChallenges', challengeId), {
      status: 'solved'
    });
    return true;
  } catch (e) {
    return false;
  }
}

// ==========================================
// SEARCH & DISCOVERY (V3, Pure Deterministic)
// ==========================================

export async function searchFlowContent(queryStr: string): Promise<{
  posts: FlowPost[];
  topics: string[];
  creators: {
    id: string;
    name: string;
    username: string;
    avatar: string;
    isVerified?: boolean;
    verificationType?: 'founder' | 'official' | 'teacher' | 'creator' | 'admin';
  }[];
}> {
  const cleanQ = queryStr.trim().toLowerCase();
  if (!cleanQ) {
    return { posts: [], topics: [], creators: [] };
  }

  // Load public posts
  const res = await fetchFlowPosts({ tab: 'for_you', limitCount: 50 });
  const allPosts = res.posts;

  // Filter posts by questionText, tags, topicName
  const matchingPosts = allPosts.filter(
    (p) =>
      p.questionText.toLowerCase().includes(cleanQ) ||
      p.topicName.toLowerCase().includes(cleanQ) ||
      p.subjectName.toLowerCase().includes(cleanQ) ||
      p.tags?.some((t) => t.toLowerCase().includes(cleanQ))
  );

  // Extract unique topics
  const topicsSet = new Set<string>();
  matchingPosts.forEach((p) => {
    if (p.topicName) topicsSet.add(p.topicName);
  });

  // Extract creators
  const creatorsMap = new Map<
    string,
    {
      id: string;
      name: string;
      username: string;
      avatar: string;
      isVerified?: boolean;
      verificationType?: 'founder' | 'official' | 'teacher' | 'creator' | 'admin';
    }
  >();
  allPosts.forEach((p) => {
    if (
      p.authorName.toLowerCase().includes(cleanQ) ||
      p.authorUsername?.toLowerCase().includes(cleanQ)
    ) {
      if (!creatorsMap.has(p.authorId)) {
        creatorsMap.set(p.authorId, {
          id: p.authorId,
          name: p.authorName,
          username: p.authorUsername || `@${p.authorName.toLowerCase().replace(/[^a-z0-9]/g, '')}`,
          avatar: p.authorAvatar,
          isVerified: p.authorIsVerified,
          verificationType: p.authorVerificationType
        });
      }
    }
  });

  return {
    posts: matchingPosts.slice(0, 20),
    topics: Array.from(topicsSet).slice(0, 10),
    creators: Array.from(creatorsMap.values()).slice(0, 10)
  };
}


/**
 * Comments: Delete comment
 */
export async function deleteFlowComment(commentId: string, postId: string): Promise<boolean> {
  try {
    await updateDoc(doc(db, 'flowComments', commentId), {
      status: 'deleted'
    });
    if (!postId.startsWith('qb_flow_')) {
      await updateDoc(doc(db, 'flowPosts', postId), {
        commentCount: increment(-1)
      }).catch(() => {});
    }
    return true;
  } catch (e) {
    return false;
  }
}

/**
 * Comments: Vote useful (💡 Пайдалы)
 */
export async function toggleVoteUsefulComment(
  commentId: string,
  userId: string
): Promise<{ usefulCount: number; isVoted: boolean }> {
  try {
    const cRef = doc(db, 'flowComments', commentId);
    const snap = await getDoc(cRef);
    if (snap.exists()) {
      const cData = snap.data() as FlowComment;
      const users = cData.usefulUserIds || [];
      const alreadyVoted = users.includes(userId);

      let newUsers: string[];
      let newCount: number;

      if (alreadyVoted) {
        newUsers = users.filter((u) => u !== userId);
        newCount = Math.max((cData.usefulCount || 1) - 1, 0);
      } else {
        newUsers = [...users, userId];
        newCount = (cData.usefulCount || 0) + 1;
      }

      await updateDoc(cRef, {
        usefulCount: newCount,
        usefulUserIds: newUsers
      });

      return { usefulCount: newCount, isVoted: !alreadyVoted };
    }
  } catch (e) {}

  return { usefulCount: 0, isVoted: false };
}

/**
 * Report Post (Шағымдану)
 */
export async function reportFlowPost(params: {
  postId: string;
  postQuestionSnippet: string;
  authorId: string;
  reportedByUserId: string;
  reportedByUserName: string;
  reason: 'Қате ақпарат' | 'Спам' | 'Орынсыз контент' | 'Басқа';
  description?: string;
}): Promise<boolean> {
  const id = `rep_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
  const report: FlowReport = {
    id,
    ...params,
    createdAt: new Date().toISOString(),
    status: 'pending'
  };

  try {
    await setDoc(doc(db, 'flowReports', id), report);
    if (!params.postId.startsWith('qb_flow_')) {
      await updateDoc(doc(db, 'flowPosts', params.postId), {
        reportCount: increment(1)
      }).catch(() => {});
    }
    return true;
  } catch (err) {
    console.warn('Report post note:', err);
    return false;
  }
}

/**
 * Admin Moderation: Fetch reported posts
 */
export async function fetchFlowReports(): Promise<FlowReport[]> {
  try {
    const q = query(collection(db, 'flowReports'), where('status', '==', 'pending'));
    const snap = await getDocs(q);
    const list: FlowReport[] = [];
    snap.forEach((d) => {
      list.push({ id: d.id, ...(d.data() as Omit<FlowReport, 'id'>) });
    });
    return list;
  } catch (e) {
    return [];
  }
}

/**
 * Admin Moderation: Hide or Delete Post
 */
export async function updateFlowPostStatus(
  postId: string,
  status: 'active' | 'hidden' | 'deleted'
): Promise<boolean> {
  try {
    if (!postId.startsWith('qb_flow_')) {
      await updateDoc(doc(db, 'flowPosts', postId), { status });
    }
    return true;
  } catch (e) {
    return false;
  }
}

/**
 * Admin Moderation: Resolve report
 */
export async function resolveFlowReport(
  reportId: string,
  resolution: 'resolved' | 'dismissed'
): Promise<boolean> {
  try {
    await updateDoc(doc(db, 'flowReports', reportId), {
      status: resolution
    });
    return true;
  } catch (e) {
    return false;
  }
}
