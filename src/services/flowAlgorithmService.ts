import {
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
  updateDoc,
  query,
  where,
  limit as firestoreLimit
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import {
  FlowPost,
  FlowUserTopicStats,
  FlowUserPreferences,
  FlowAlgorithmConfig,
  DEFAULT_ALGORITHM_CONFIG,
  FlowCandidateScoreBreakdown
} from '../types/flow';

// In-memory cache for user preferences & topic stats to ensure zero-lag scrolling
const preferencesCache = new Map<string, FlowUserPreferences>();
const userTopicStatsCache = new Map<string, Map<string, FlowUserTopicStats>>();
const seenPostBuffer = new Map<string, Set<string>>(); // userId -> Set<postId>
const sessionSeenPosts = new Set<string>();
const sessionSkippedPosts = new Set<string>();

/**
 * Fetch or get cached user preferences
 */
export async function getFlowUserPreferences(userId: string): Promise<FlowUserPreferences> {
  if (!userId) {
    return {
      userId: 'anonymous',
      hiddenAuthorIds: [],
      lessPreferredTopics: [],
      seenPostIds: [],
      updatedAt: new Date().toISOString()
    };
  }

  if (preferencesCache.has(userId)) {
    return preferencesCache.get(userId)!;
  }

  try {
    const snap = await getDoc(doc(db, 'flowUserPreferences', userId));
    if (snap.exists()) {
      const data = snap.data() as FlowUserPreferences;
      preferencesCache.set(userId, data);
      return data;
    }
  } catch (err) {
    console.warn('Flow preferences note:', err);
  }

  const defaultPref: FlowUserPreferences = {
    userId,
    hiddenAuthorIds: [],
    lessPreferredTopics: [],
    seenPostIds: [],
    updatedAt: new Date().toISOString()
  };
  preferencesCache.set(userId, defaultPref);
  return defaultPref;
}

/**
 * Fetch user's topic performance profile
 */
export async function getFlowUserTopicStats(
  userId: string
): Promise<Map<string, FlowUserTopicStats>> {
  if (!userId) return new Map();

  if (userTopicStatsCache.has(userId)) {
    return userTopicStatsCache.get(userId)!;
  }

  const statsMap = new Map<string, FlowUserTopicStats>();
  try {
    const q = query(
      collection(db, 'flowUserTopicStats'),
      where('userId', '==', userId),
      firestoreLimit(100)
    );
    const snap = await getDocs(q);
    snap.forEach((d) => {
      const item = d.data() as FlowUserTopicStats;
      statsMap.set(item.topicId, item);
      statsMap.set(item.topicName, item);
    });
  } catch (err) {
    console.warn('Flow topic stats note:', err);
  }

  userTopicStatsCache.set(userId, statsMap);
  return statsMap;
}

/**
 * Record post viewed (meaningfully visible in viewport >= 1 second)
 * Efficiently debounced/buffered to prevent excessive Firestore writes
 */
export function recordFlowPostSeen(userId: string, postId: string) {
  if (!userId || !postId) return;
  sessionSeenPosts.add(postId);

  let userBuffer = seenPostBuffer.get(userId);
  if (!userBuffer) {
    userBuffer = new Set();
    seenPostBuffer.set(userId, userBuffer);
  }
  userBuffer.add(postId);

  // Sync to local preferences cache
  const pref = preferencesCache.get(userId);
  if (pref) {
    if (!pref.seenPostIds.includes(postId)) {
      pref.seenPostIds.push(postId);
      if (pref.seenPostIds.length > 200) {
        pref.seenPostIds = pref.seenPostIds.slice(-200); // keep last 200 seen
      }
    }
  }

  // Periodic batch sync to Firestore (every 10 seen posts or on flush)
  if (userBuffer.size >= 10) {
    flushSeenPostsToFirebase(userId);
  }
}

/**
 * Flush accumulated seen posts to Firebase
 */
export async function flushSeenPostsToFirebase(userId: string) {
  const userBuffer = seenPostBuffer.get(userId);
  if (!userId || !userBuffer || userBuffer.size === 0) return;

  const toFlush = Array.from(userBuffer);
  userBuffer.clear();

  try {
    const pref = await getFlowUserPreferences(userId);
    const combined = Array.from(new Set([...pref.seenPostIds, ...toFlush])).slice(-200);
    pref.seenPostIds = combined;
    pref.updatedAt = new Date().toISOString();

    await setDoc(doc(db, 'flowUserPreferences', userId), pref, { merge: true });
  } catch (err) {
    console.warn('Flush seen posts note:', err);
  }
}

/**
 * Record Skip Signal (quickly scrolled past without answering)
 * Very lightweight; low individual importance
 */
export function recordFlowPostSkip(userId: string, postId: string) {
  if (!postId) return;
  sessionSkippedPosts.add(postId);
}

/**
 * Record Learning Signal after answering a question
 * Deterministically updates user's per-topic performance
 */
export async function recordFlowAnswerSignal(params: {
  userId: string;
  subjectId: string;
  topicId: string;
  topicName: string;
  isCorrect: boolean;
  responseTimeMs?: number;
}) {
  const { userId, subjectId, topicId, topicName, isCorrect, responseTimeMs } = params;
  if (!userId) return;

  const topicKey = topicId || 'general';
  const statId = `${userId}_${topicKey.replace(/[^a-zA-Z0-9_]/g, '_')}`;

  const statsMap = await getFlowUserTopicStats(userId);
  let existing = statsMap.get(topicKey);

  const prevAttempts = existing?.attempts || 0;
  const prevCorrect = existing?.correct || 0;
  const prevWrong = existing?.wrong || 0;
  const prevRecentWrong = existing?.recentWrong || 0;
  const prevRecentCorrect = existing?.recentCorrect || 0;

  const newAttempts = prevAttempts + 1;
  const newCorrect = prevCorrect + (isCorrect ? 1 : 0);
  const newWrong = prevWrong + (isCorrect ? 0 : 1);
  const newAccuracy = Number((newCorrect / newAttempts).toFixed(2));

  // Recent streaks
  const newRecentWrong = isCorrect ? 0 : prevRecentWrong + 1;
  const newRecentCorrect = isCorrect ? prevRecentCorrect + 1 : 0;

  // Deterministic weakness score calculation:
  // Base wrong rate + penalty for consecutive recent wrong
  let weaknessScore = 1 - newAccuracy;
  if (newRecentWrong >= 2) weaknessScore += 0.2;
  if (newAttempts < 3) weaknessScore = 0.5; // neutral when low data

  const updatedStat: FlowUserTopicStats = {
    id: statId,
    userId,
    subjectId,
    topicId: topicKey,
    topicName: topicName || 'Жалпы тақырып',
    attempts: newAttempts,
    correct: newCorrect,
    wrong: newWrong,
    accuracy: newAccuracy,
    averageResponseTimeMs: responseTimeMs || 10000,
    lastSeenAt: new Date().toISOString(),
    lastAnsweredAt: new Date().toISOString(),
    recentCorrect: newRecentCorrect,
    recentWrong: newRecentWrong,
    weaknessScore: Number(weaknessScore.toFixed(2))
  };

  // Update in-memory cache
  statsMap.set(topicKey, updatedStat);
  statsMap.set(topicName, updatedStat);

  // Persist to Firestore asynchronously
  try {
    await setDoc(doc(db, 'flowUserTopicStats', statId), updatedStat, { merge: true });
  } catch (err) {
    console.warn('Persist topic stats note:', err);
  }
}

/**
 * Hide / Mute Creator for Current User ("Авторды жасыру")
 * Stored privately without notifying the creator
 */
export async function hideCreatorForUser(
  userId: string,
  authorId: string
): Promise<{ success: boolean }> {
  if (!userId || !authorId) return { success: false };

  try {
    const pref = await getFlowUserPreferences(userId);
    if (!pref.hiddenAuthorIds.includes(authorId)) {
      pref.hiddenAuthorIds.push(authorId);
      pref.updatedAt = new Date().toISOString();
      await setDoc(doc(db, 'flowUserPreferences', userId), pref, { merge: true });
    }
    return { success: true };
  } catch (err) {
    console.error('Hide creator error:', err);
    return { success: false };
  }
}

/**
 * Negative Signal: "Мұндайды аз көрсету" (less of this topic)
 */
export async function addLessPreferredTopic(
  userId: string,
  topicNameOrId: string
): Promise<{ success: boolean }> {
  if (!userId || !topicNameOrId) return { success: false };

  try {
    const pref = await getFlowUserPreferences(userId);
    if (!pref.lessPreferredTopics.includes(topicNameOrId)) {
      pref.lessPreferredTopics.push(topicNameOrId);
      pref.updatedAt = new Date().toISOString();
      await setDoc(doc(db, 'flowUserPreferences', userId), pref, { merge: true });
    }
    return { success: true };
  } catch (err) {
    console.error('Less preferred topic error:', err);
    return { success: false };
  }
}

/**
 * Check if friends/squad members answered this post
 * Returns real count and friend name if true (No fake social proof!)
 */
export async function getRealSquadAnswerProof(
  postId: string,
  squadMemberIds: Set<string>,
  squadMembersMap: Map<string, string> // id -> name
): Promise<{ count: number; friendName?: string }> {
  if (!postId || squadMemberIds.size === 0) {
    return { count: 0 };
  }

  try {
    // Check flowResponses for this post
    const q = query(
      collection(db, 'flowResponses'),
      where('postId', '==', postId),
      firestoreLimit(20)
    );
    const snap = await getDocs(q);
    const answeringMembers: string[] = [];

    snap.forEach((d) => {
      const data = d.data();
      if (data.userId && squadMemberIds.has(data.userId)) {
        answeringMembers.push(squadMembersMap.get(data.userId) || data.userName || 'Сквад мүшесі');
      }
    });

    if (answeringMembers.length > 0) {
      return {
        count: answeringMembers.length,
        friendName: answeringMembers[0]
      };
    }
  } catch (e) {}

  return { count: 0 };
}

/**
 * SQUAD FLOW V4 DETERMINISTIC RANKING ENGINE ("САҒАН")
 * Optimizes for: LEARNING VALUE + RELEVANCE + QUALITY + DIVERSITY (Zero Gemini API Calls)
 */
export function rankForYouFeed(params: {
  candidates: FlowPost[];
  userId?: string;
  profileSubjects?: string[]; // e.g. ['math', 'history', 'djt', 'general']
  weakestSubject?: string;
  strongestSubject?: string;
  userTopicStats?: Map<string, FlowUserTopicStats>;
  preferences?: FlowUserPreferences;
  followedAuthorIds?: Set<string>;
  squadMemberIds?: Set<string>;
  answeredPostIds?: Set<string>;
  config?: FlowAlgorithmConfig;
  limitCount?: number;
}): {
  rankedPosts: FlowPost[];
  scoreBreakdowns: Map<string, FlowCandidateScoreBreakdown>;
} {
  const {
    candidates,
    userId,
    profileSubjects = ['math', 'history'],
    weakestSubject,
    strongestSubject,
    userTopicStats = new Map(),
    preferences,
    followedAuthorIds = new Set(),
    squadMemberIds = new Set(),
    answeredPostIds = new Set(),
    config = DEFAULT_ALGORITHM_CONFIG,
    limitCount = 15
  } = params;

  const hiddenAuthors = new Set(preferences?.hiddenAuthorIds || []);
  const lessPreferred = new Set(preferences?.lessPreferredTopics || []);
  const seenPosts = new Set(preferences?.seenPostIds || []);

  const scoredCandidates: { post: FlowPost; breakdown: FlowCandidateScoreBreakdown }[] = [];
  const scoreBreakdowns = new Map<string, FlowCandidateScoreBreakdown>();

  const now = Date.now();

  for (const post of candidates) {
    // 1. STRICT SAFETY & PRIVACY: Filter out hidden, deleted, or blocked authors
    if (post.status === 'hidden' || post.status === 'deleted' || post.status === 'pending') {
      continue;
    }
    if (hiddenAuthors.has(post.authorId)) {
      continue;
    }

    // 2. PROFILE SUBJECT RELEVANCE (~30%)
    let subjectScore = 8; // baseline variety
    const isProfileSubject =
      profileSubjects.includes(post.subjectId) ||
      profileSubjects.some((s) => post.subjectName?.toLowerCase().includes(s.toLowerCase()));

    // Mandatory UNT subjects (Kazakhstan History, Math Literacy, Reading) always get solid relevance
    const isMandatory =
      post.subjectId === 'history' ||
      post.subjectId === 'math' ||
      post.subjectName?.includes('тарих') ||
      post.subjectName?.includes('сауаттылық');

    const isWeakestSubject =
      weakestSubject &&
      (post.subjectId.toLowerCase() === weakestSubject.toLowerCase() ||
        post.subjectName?.toLowerCase().includes(weakestSubject.toLowerCase()) ||
        (weakestSubject.includes('тарих') && post.subjectId === 'history') ||
        (weakestSubject.includes('мат') && post.subjectId === 'math'));

    const isStrongestSubject =
      strongestSubject &&
      (post.subjectId.toLowerCase() === strongestSubject.toLowerCase() ||
        post.subjectName?.toLowerCase().includes(strongestSubject.toLowerCase()) ||
        (strongestSubject.includes('тарих') && post.subjectId === 'history') ||
        (strongestSubject.includes('мат') && post.subjectId === 'math'));

    if (isWeakestSubject) {
      subjectScore = config.subjectWeight + 5; // extra boost for student's weakest subject
    } else if (isProfileSubject) {
      subjectScore = config.subjectWeight; // 30 pts
    } else if (isStrongestSubject) {
      subjectScore = Math.round(config.subjectWeight * 0.6); // lighter review for student's strongest
    } else if (isMandatory) {
      subjectScore = Math.round(config.subjectWeight * 0.7); // ~21 pts
    }

    // 3. WEAK TOPIC BOOST (~20%)
    let weakTopicScore = 5; // neutral baseline
    let recommendationReason = 'ҰБТ-ның негізгі пәні бойынша ұсынылды';

    if (isWeakestSubject) {
      recommendationReason = `«${post.subjectName}» әлсіз бағытыңызды жақсарту үшін ұсынылды`;
    }

    const topicStat = userTopicStats.get(post.topicId) || userTopicStats.get(post.topicName);
    if (topicStat && topicStat.attempts >= config.minAttemptsForWeakness) {
      if (topicStat.accuracy < 0.6 || (topicStat.recentWrong || 0) >= 2) {
        // High weakness score: boost this topic
        const errorWeight = 1 - topicStat.accuracy;
        weakTopicScore = Math.min(
          config.weakTopicWeight,
          Math.round(errorWeight * config.weakTopicWeight) + ((topicStat.recentWrong || 0) >= 2 ? 6 : 0)
        );
        recommendationReason = `«${post.topicName}» тақырыбында жақында қателер болғандықтан нығайтуға ұсынылды`;
      } else if (topicStat.accuracy >= 0.8) {
        // Strong topic: light review score
        weakTopicScore = 3;
        recommendationReason = `«${post.topicName}» бойынша біліміңізді қайталап бекіту үшін`;
      }
    } else {
      if (isWeakestSubject) {
        recommendationReason = `«${post.subjectName}» әлсіз бағытыңызды жақсарту үшін ұсынылды`;
      } else if (isProfileSubject) {
        recommendationReason = `Сіз таңдаған бағыт: ${post.subjectName}`;
      }
    }

    // 4. UNSEEN CONTENT BOOST (~15%)
    let unseenScore = config.unseenWeight; // 15 pts
    const isAnswered = answeredPostIds.has(post.id);
    const isSeen = seenPosts.has(post.id) || sessionSeenPosts.has(post.id);

    if (isAnswered) {
      unseenScore = 0;
    } else if (isSeen) {
      unseenScore = 5;
    }

    // 5. CONTENT QUALITY SCORE (~10%)
    // Quality based on real engagement ratio minus skips/reports with small sample protection
    let qualityScore = 5; // neutral
    const answers = post.answerCount || 0;
    const likes = post.likeCount || 0;
    const saves = post.saveCount || 0;

    if (answers >= 3) {
      const usefulRatio = (likes * 2 + saves * 3) / Math.max(answers, 1);
      qualityScore = Math.min(config.qualityWeight, Math.round(usefulRatio * 4) + 3);
      if (qualityScore >= 7) {
        recommendationReason = 'Студенттер ең пайдалы деп бағалаған сапалы сұрақ';
      }
    }

    // 6. FRESHNESS SCORE (~10%)
    let freshnessScore = 4;
    try {
      const postTime = new Date(post.createdAt).getTime();
      const ageHours = (now - postTime) / (1000 * 60 * 60);
      if (ageHours < 24) {
        freshnessScore = config.freshnessWeight;
        if (!topicStat) {
          recommendationReason = 'Жаңадан жарияланған жазба';
        }
      } else if (ageHours < 72) {
        freshnessScore = 7;
      }
    } catch (e) {}

    // 7. FOLLOWED CREATOR BOOST (~5%)
    let followScore = 0;
    if (followedAuthorIds.has(post.authorId)) {
      followScore = config.followWeight;
      recommendationReason = `Сіз жазылған автор: @${post.authorName}`;
    }

    // 8. SQUAD/SOCIAL RELEVANCE (~5%)
    let socialScore = 0;
    if (squadMemberIds.has(post.authorId) || post.visibility === 'squad') {
      socialScore = config.socialWeight;
      recommendationReason = 'Сквад мүшелерімен бірге шешу үшін';
    }

    // 9. EXPLORATION / NEW DISCOVERY (~5%)
    let explorationScore = 0;
    // New posts with low exposure get an exploration opportunity
    if (answers < 5 && post.sourceType === 'user_post') {
      explorationScore = config.explorationWeight;
      if (!isProfileSubject) {
        recommendationReason = 'Жаңа авторлар мен сұрақтарды ашу (Discovery)';
      }
    }

    // 10. PENALTIES
    let repetitionPenalty = 0;
    if (isAnswered) {
      repetitionPenalty = 30; // heavy penalty for recently answered
    } else if (sessionSeenPosts.has(post.id)) {
      repetitionPenalty = 15;
    }

    let negativeSignalPenalty = 0;
    if (lessPreferred.has(post.topicName) || lessPreferred.has(post.topicId)) {
      negativeSignalPenalty = 25; // user chose "Мұндайды аз көрсету"
    }

    // TOTAL SCORE CALCULATION
    const totalScore = Math.max(
      0,
      subjectScore +
        weakTopicScore +
        unseenScore +
        qualityScore +
        freshnessScore +
        followScore +
        socialScore +
        explorationScore -
        repetitionPenalty -
        negativeSignalPenalty
    );

    const breakdown: FlowCandidateScoreBreakdown = {
      postId: post.id,
      subjectScore,
      weakTopicScore,
      unseenScore,
      qualityScore,
      freshnessScore,
      followScore,
      socialScore,
      explorationScore,
      repetitionPenalty,
      negativeSignalPenalty,
      totalScore,
      recommendationReason
    };

    scoredCandidates.push({ post, breakdown });
    scoreBreakdowns.set(post.id, breakdown);
  }

  // Initial Sort by Total Score Descending
  scoredCandidates.sort((a, b) => b.breakdown.totalScore - a.breakdown.totalScore);

  // 11. DIVERSITY & SPACING RE-RANKING:
  // - Max 2 consecutive from same topic
  // - Max 2 consecutive from same author
  // - Avoid monotonous stacking of identical post types
  const finalRanked: FlowPost[] = [];
  const remaining = [...scoredCandidates];

  let consecutiveTopic = '';
  let consecutiveTopicCount = 0;
  let consecutiveAuthor = '';
  let consecutiveAuthorCount = 0;

  while (remaining.length > 0 && finalRanked.length < limitCount) {
    let pickIndex = -1;

    for (let i = 0; i < remaining.length; i++) {
      const candidate = remaining[i].post;
      const isSameTopic = candidate.topicName === consecutiveTopic;
      const isSameAuthor = candidate.authorId === consecutiveAuthor;

      if (isSameTopic && consecutiveTopicCount >= config.maxSameTopicConsecutive) {
        continue; // skip to respect topic spacing
      }
      if (isSameAuthor && consecutiveAuthorCount >= config.maxSameAuthorConsecutive) {
        continue; // skip to respect author spacing
      }

      pickIndex = i;
      break;
    }

    // If all candidates hit diversity limits, fall back to top remaining
    if (pickIndex === -1) {
      pickIndex = 0;
    }

    const [selected] = remaining.splice(pickIndex, 1);
    finalRanked.push(selected.post);

    if (selected.post.topicName === consecutiveTopic) {
      consecutiveTopicCount++;
    } else {
      consecutiveTopic = selected.post.topicName;
      consecutiveTopicCount = 1;
    }

    if (selected.post.authorId === consecutiveAuthor) {
      consecutiveAuthorCount++;
    } else {
      consecutiveAuthor = selected.post.authorId;
      consecutiveAuthorCount = 1;
    }
  }

  return {
    rankedPosts: finalRanked,
    scoreBreakdowns
  };
}
