export type FlowPostType =
  | 'test'
  | 'problem'
  | 'true_false'
  | 'find_mistake'
  | 'ask'
  | 'question'
  | 'fact'
  | 'thought'
  | 'plan'
  | 'topic';

/** The five things Flow is made of: every post is one of these, never a person's photo. */
export type FlowKind = 'question' | 'thought' | 'plan' | 'problem' | 'topic';

export function flowKindOf(post: Pick<FlowPost, 'type'>): FlowKind {
  if (post.type === 'thought' || post.type === 'plan' || post.type === 'topic' || post.type === 'problem') return post.type;
  return 'question';
}

export type FlowVisibility = 'public' | 'squad' | 'private';

export type FlowPostStatus = 'published' | 'pending' | 'hidden' | 'deleted' | 'active';

export type FlowPostSource = 'user_post' | 'question_bank' | 'library';

export interface FlowPostOption {
  id: 'A' | 'B' | 'C' | 'D';
  text: string;
}

export interface FlowMusicTrack {
  id: string;
  title: string;
  artistLabel: string;
  audioUrl: string;
  duration: number; // in seconds
  category: 'Focus' | 'Lo-fi' | 'Dark Study' | 'Piano' | 'Cyber' | 'Calm' | 'No Music';
  isActive: boolean;
}

export interface FlowPost {
  id: string;
  authorId: string;
  authorName: string;
  authorUsername?: string;
  authorAvatar: string;
  authorBio?: string;
  authorIsVerified?: boolean;
  authorVerificationType?: 'founder' | 'official' | 'teacher' | 'creator' | 'admin';
  type: FlowPostType;
  subjectId: 'math' | 'history' | 'djt' | 'general';
  subjectName: string;
  topicId: string;
  topicName: string;
  questionText: string;
  options: FlowPostOption[];
  correctAnswer?: 'A' | 'B' | 'C' | 'D' | string;
  explanation: string;
  problemSolution?: string; // For 'problem' or 'find_mistake'
  caption?: string; // Extra line of a topic card
  planItems?: string[]; // Steps of a 'plan' post
  musicTrackId?: string;
  acceptedAnswerCommentId?: string; // For 'ask' post type
  imageUrl?: string; // Optional illustration image for problem
  tags: string[];
  visibility: FlowVisibility;
  squadId?: string;
  squadName?: string;
  createdAt: string;
  updatedAt: string;
  status: FlowPostStatus;
  sourceType: FlowPostSource;
  sourceQuestionId?: string;

  // Real aggregate statistics
  answerCount: number;
  correctCount: number;
  optionCounts: {
    A: number;
    B: number;
    C: number;
    D: number;
  };
  likeCount: number; // 🧠 Пайдалы
  hardCount?: number; // 😈 Қиын
  saveCount: number; // 🔖 Қайталау
  commentCount: number; // 💬 Пікір
  reportCount?: number;
}

export interface FlowResponse {
  id: string;
  postId: string;
  userId: string;
  userName: string;
  selectedAnswer: 'A' | 'B' | 'C' | 'D';
  isCorrect: boolean;
  answeredAt: string;
  responseTimeMs?: number;
}

export type FlowCommentType = 'comment' | 'explanation' | 'question';

export interface FlowComment {
  id: string;
  postId: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  text: string;
  commentType?: FlowCommentType; // 💬 Пікір | 💡 Түсіндіру | ❓ Сұрақ
  usefulCount: number;
  usefulUserIds: string[];
  isAcceptedBestAnswer?: boolean;
  createdAt: string;
  updatedAt: string;
  status: 'active' | 'deleted';
}

export interface FlowFollow {
  id: string; // `${followerId}_${followingId}`
  followerId: string;
  followingId: string;
  createdAt: string;
}

export interface FlowChallenge {
  id: string;
  postId: string;
  postQuestionSnippet: string;
  subjectName: string;
  fromUserId: string;
  fromUserName: string;
  fromUserAvatar: string;
  toUserId: string;
  toUserName: string;
  message: string;
  status: 'pending' | 'solved' | 'dismissed';
  createdAt: string;
}

export interface CreatorProfileData {
  userId: string;
  displayName: string;
  username: string;
  avatar: string;
  bio?: string;
  subjects: string[];
  followersCount: number;
  followingCount: number;
  publishedCount: number;
  totalSolvedCount: number;
  usefulVotesCount: number;
  isFollowing?: boolean;
  isVerified?: boolean;
  verificationType?: 'founder' | 'official' | 'teacher' | 'creator' | 'admin';
  verifiedAt?: string;
  verifiedBy?: string;
  xp?: number;
  bestCombo?: number;
  creatorReputation?: number;
  createdAt?: string;
}

export interface FlowSaved {
  id: string;
  userId: string;
  postId: string;
  savedAt: string;
}

export interface FlowReport {
  id: string;
  postId: string;
  postQuestionSnippet: string;
  authorId: string;
  reportedByUserId: string;
  reportedByUserName: string;
  reason: 'Қате ақпарат' | 'Спам' | 'Орынсыз контент' | 'Басқа';
  description?: string;
  createdAt: string;
  status: 'pending' | 'resolved' | 'dismissed';
}

// ==========================================
// SQUAD FLOW V2: GAME LAYER TYPES
// ==========================================

export interface ComboMilestone {
  streak: number;
  label: string;
  message: string;
  bonusXp: number;
}

export const COMBO_MILESTONES: Record<number, ComboMilestone> = {
  5: { streak: 5, label: 'x5 COMBO', message: '🔥 Жақсы бастама!', bonusXp: 5 },
  10: { streak: 10, label: 'x10 COMBO', message: '⚡ x10 COMBO!', bonusXp: 10 },
  20: { streak: 20, label: 'x20 COMBO', message: '🧠 Ми қызды!', bonusXp: 15 },
  30: { streak: 30, label: 'x30 COMBO', message: '🚀 Тоқтату қиын болып барады...', bonusXp: 20 },
  50: { streak: 50, label: 'x50 COMBO', message: '👑 FLOW MACHINE', bonusXp: 30 }
};

export interface FlowSessionStats {
  sessionStartedAt: number;
  questionsAnswered: number;
  correctAnswers: number;
  wrongAnswers: number;
  currentCombo: number;
  highestComboInSession: number;
}

export interface FlowUserStats {
  userId: string;
  totalFlowAnswers: number;
  totalFlowCorrect: number;
  bestCombo: number;
  bossesDefeated: number;
  updatedAt: string;
}

export interface FlowQuestionStats {
  postId: string;
  answerCount: number;
  correctCount: number;
  optionCounts?: {
    A: number;
    B: number;
    C: number;
    D: number;
  };
  updatedAt?: string;
}

export interface BossConfig {
  minResponses: number; // e.g. 20
  maxCorrectRate: number; // e.g. 0.35 (35%)
  bossBonusXp: number; // e.g. 25 XP
  appearanceFrequencyMin: number; // e.g. every 6-9 questions
}

export const DEFAULT_BOSS_CONFIG: BossConfig = {
  minResponses: 20,
  maxCorrectRate: 0.35,
  bossBonusXp: 25,
  appearanceFrequencyMin: 7
};

export type FlowFeedItemType =
  | { type: 'post'; post: FlowPost; isBoss?: boolean; bossAccuracy?: number }
  | { type: 'progress_card'; stats: FlowSessionStats }
  | { type: 'fun_milestone'; count: number; text: string };

// ==========================================
// SQUAD FLOW V4: PERSONALIZATION ENGINE TYPES
// ==========================================

export interface FlowUserTopicStats {
  id: string; // `${userId}_${topicId}`
  userId: string;
  subjectId: string;
  topicId: string;
  topicName: string;
  attempts: number;
  correct: number;
  wrong: number;
  accuracy: number;
  averageResponseTimeMs?: number;
  lastSeenAt: string;
  lastAnsweredAt?: string;
  savedCount?: number;
  usefulCount?: number;
  recentCorrect?: number;
  recentWrong?: number;
  weaknessScore?: number;
}

export interface FlowUserPreferences {
  userId: string;
  hiddenAuthorIds: string[]; // "Авторды жасыру"
  lessPreferredTopics: string[]; // "Мұндайды аз көрсету" (topicId or topicName)
  seenPostIds: string[]; // recently seen post IDs
  seenPostTimestamps?: Record<string, number>;
  updatedAt: string;
}

export interface FlowAlgorithmConfig {
  subjectWeight: number; // default ~30
  weakTopicWeight: number; // default ~20
  unseenWeight: number; // default ~15
  qualityWeight: number; // default ~10
  freshnessWeight: number; // default ~10
  followWeight: number; // default ~5
  socialWeight: number; // default ~5
  explorationWeight: number; // default ~5
  maxSameTopicConsecutive: number; // default 2
  maxSameAuthorConsecutive: number; // default 2
  minAttemptsForWeakness: number; // default 3
}

export const DEFAULT_ALGORITHM_CONFIG: FlowAlgorithmConfig = {
  subjectWeight: 30,
  weakTopicWeight: 20,
  unseenWeight: 15,
  qualityWeight: 10,
  freshnessWeight: 10,
  followWeight: 5,
  socialWeight: 5,
  explorationWeight: 5,
  maxSameTopicConsecutive: 2,
  maxSameAuthorConsecutive: 2,
  minAttemptsForWeakness: 3
};

export interface FlowCandidateScoreBreakdown {
  postId: string;
  subjectScore: number;
  weakTopicScore: number;
  unseenScore: number;
  qualityScore: number;
  freshnessScore: number;
  followScore: number;
  socialScore: number;
  explorationScore: number;
  repetitionPenalty: number;
  negativeSignalPenalty: number;
  totalScore: number;
  recommendationReason: string;
}

