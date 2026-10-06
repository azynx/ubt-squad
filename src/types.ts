export type SubjectId = 'history' | 'math';
export type SubjectType = SubjectId;

export type Difficulty = 'easy' | 'medium' | 'hard' | 'boss';

export type FriendStatus = 'online' | 'studying' | 'resting' | 'offline';

export interface QuestionOption {
  id: string;
  text: string;
}

export interface QuestionComment {
  id: string;
  authorName: string;
  authorAvatar: string;
  text: string;
  timestamp: string;
  likes?: number;
}

export interface Question {
  id: string;
  subjectId: SubjectId;
  topic: string;
  difficulty: Difficulty;
  question: string;
  diagram?: string;
  options: QuestionOption[];
  correctAnswerId: string;
  explanation: string;
  xpReward: number;
  comments?: QuestionComment[];
  source?: string;
  sourceMaterialId?: string;
  sourceFileName?: string;
  sourceTopic?: string;
  needsReview?: boolean;
  createdBy?: string;
  creatorName?: string;
  isPublicToGroup?: boolean;
  groupId?: string;
  materialId?: string;
  createdAt?: string;
}

export interface UserAnswerRecord {
  questionId: string;
  selectedOptionId: string;
  isCorrect: boolean;
  timestamp: string;
  timeSpentSeconds: number;
}

export interface MistakeRecord {
  id: string;
  userId?: string;
  questionId: string;
  subjectId?: SubjectId;
  topic?: string;
  questionText?: string;
  userAnswerId: string;
  correctAnswerId?: string;
  explanation?: string;
  timestamp: string;
  resolved: boolean;
  mistakeCount: number;
  notes?: string;
}

export interface SquadMember {
  id: string;
  currentGroupId?: string;
  name: string;
  avatar: string;
  email?: string;
  role?: 'owner' | 'admin' | 'member';
  status: FriendStatus;
  statusText?: string;
  xp: number;
  weeklyXp: number;
  streak: number;
  questionsToday: number;
  targetToday: number;
  totalQuestions: number;
  correctQuestions: number;
  accuracy: number;
  studyMinutes?: number;
  strongestSubject: string;
  weakestSubject: string;
  bestCombo?: number;
  bossesDefeated?: number;
  totalFlowAnswers?: number;
  totalFlowCorrect?: number;
  isCurrentUser?: boolean;
  isAdmin?: boolean;
  lastSeen?: string;
  telegram_id?: string;
  telegramUsername?: string;
  isTelegramUser?: boolean;
  isGuest?: boolean;
  lastActivityDate?: string;
  username?: string;
  bio?: string;
  selectedSubjects?: string[];
  isVerified?: boolean;
  verificationType?: 'founder' | 'official' | 'teacher' | 'creator' | 'admin';
  verifiedAt?: string;
  verifiedBy?: string;
  creatorReputation?: number;
  createdAt?: string;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  category: 'questions' | 'streak' | 'accuracy' | 'battle' | 'study' | 'boss';
  unlocked: boolean;
  progress: number;
  maxProgress: number;
  xpReward: number;
}

export interface DailyMission {
  id: string;
  date: string;
  title: string;
  historyTarget: number;
  historyCompleted: number;
  mathTarget: number;
  mathCompleted: number;
  studyMinutesTarget: number;
  studyMinutesCompleted: number;
  rewardXp: number;
  completed: boolean;
}

export interface SquadGroup {
  id: string;
  name: string;
  subtitle?: string;
  inviteCode: string;
  ownerId: string;
  ownerName?: string;
  daysUntilUbt: number;
  targetXp: number;
  currentXp: number;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  groupId?: string;
  senderId: string;
  senderName: string;
  senderAvatar: string;
  text: string;
  timestamp: string;
  replyToId?: string;
  replyToText?: string;
  reactions?: { [emoji: string]: string[] };
}

export interface FriendChallenge {
  id: string;
  fromMemberId: string;
  fromMemberName: string;
  fromMemberAvatar: string;
  toMemberId: string;
  questionId: string;
  note: string;
  status: 'pending' | 'solved' | 'failed';
  friendAnswerId?: string;
  solvedAt?: string;
}

export interface BattlePlayer {
  memberId: string;
  name: string;
  avatar: string;
  score: number;
  accuracy: number;
  timeSeconds: number;
  answers: boolean[];
}

export interface BattleRecord {
  id: string;
  timestamp: string;
  subjectTitle: string;
  players: BattlePlayer[];
  winnerName: string;
  xpEarned: number;
}

export interface StudySessionLog {
  id: string;
  memberId: string;
  durationMinutes: number;
  mode: '25/5' | '50/10' | 'custom';
  timestamp: string;
  xpEarned: number;
}

export interface KeyDate {
  date: string;
  event: string;
  significance: string;
}

export interface KeyFigure {
  name: string;
  role: string;
  achievements: string;
}

export interface KeyRelation {
  cause: string;
  effect: string;
  description: string;
}

export interface KeyConcept {
  term: string;
  definition: string;
}

export interface Flashcard {
  id: string;
  materialId?: string;
  front: string;
  back: string;
  topic?: string;
  isMarkedForReview?: boolean;
}

export interface FeynmanTask {
  id: string;
  topic: string;
  prompt: string;
  keyPointsToCover: string[];
}

export interface TopicStructureItem {
  id: string;
  title: string;
  subtopics: string[];
}

export interface StudyPackage {
  summary: string; // 1. Қысқаша конспект
  keyConcepts: KeyConcept[]; // 2. Негізгі ұғымдар
  keyDates: KeyDate[]; // 3. Маңызды даталар
  keyFigures: KeyFigure[]; // 4. Маңызды тұлғалар
  keyRelations: KeyRelation[]; // 5. Негізгі оқиғалар мен байланыстар
  questions: Question[]; // 6. AI-generated questions
  flashcards: Flashcard[]; // 7. Flashcards
  feynmanTasks: FeynmanTask[]; // 8. Feynman tasks
  reviewQuestions: string[]; // 9. Review questions
  topicStructure: TopicStructureItem[]; // 10. Topic structure
}

export interface MaterialChatMessage {
  id: string;
  materialId: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
}

export interface Material {
  id: string;
  title: string;
  description: string;
  subjectId: SubjectId;
  topic: string;
  content: string;
  sourceFileName?: string;
  sourceFileType?: 'pdf' | 'docx' | 'txt' | 'image' | 'paste' | 'questions';
  chunksCount?: number;
  studyPackage?: StudyPackage;
  createdBy: string;
  creatorName: string;
  groupId?: string;
  visibility: 'private' | 'group';
  createdAt: string;
  tags?: string[];
}

export interface FeynmanSession {
  id: string;
  userId: string;
  userName: string;
  groupId?: string;
  topic: string;
  materialId?: string;
  mode: 'text' | 'voice';
  userExplanation: string;
  strengths: string;
  missingConcepts: string;
  reviewAdvice: string;
  score: number;
  createdAt: string;
}

export interface MicroLesson {
  id: string;
  subjectId: SubjectId;
  topic: string;
  title: string;
  coreIdea: string;
  keyDateOrFormula: string;
  example: string;
  shortTask: string;
  feynmanPrompt: string;
  quickQuestion: {
    question: string;
    options: { id: string; text: string }[];
    correctAnswerId: string;
    explanation: string;
  };
}

// ----------------------------------------------------
// SOCIAL LEARNING — STUDY TOGETHER (БІРГЕ ОҚУ) TYPES
// ----------------------------------------------------

export interface StudyRoomParticipant {
  id: string;
  name: string;
  avatar: string;
  role: 'host' | 'member';
  micEnabled: boolean;
  cameraEnabled: boolean;
  handRaised?: boolean;
  isSpeaking?: boolean;
  joinedAt: string;
  currentStreak?: number;
  score?: number;
  currentTask?: string;
}

export interface StudyRoomMessage {
  id: string;
  roomId: string;
  senderId: string;
  senderName: string;
  senderAvatar: string;
  text: string;
  timestamp: string;
  type?: 'text' | 'reaction' | 'question_share' | 'system';
}

export interface StudyRoomCallState {
  isCallActive: boolean;
  startedAt?: string;
  activePeerIds: string[];
}

export interface StudyRoomTimerState {
  durationMinutes: number;
  remainingSeconds: number;
  isRunning: boolean;
  startedAt?: string;
  endsAt?: string;
}

export type EducationalGameMode = 'hotseat' | 'whoknows' | 'teacher' | 'quiz' | 'battle';

export interface StudyRoomQuizState {
  id: string;
  title: string;
  gameMode?: EducationalGameMode;
  courseSource?: 'ali_courses' | 'bank' | 'ai';
  grade?: number; // 6 or 10
  paragraph?: string; // '§1–2', '§3–4', etc.
  questions: Question[];
  currentQuestionIndex: number;
  status: 'idle' | 'lobby' | 'in_progress' | 'review' | 'finished';
  currentActivePlayerId?: string; // for Hot Seat mode (only this player can answer)
  buzzerWinnerId?: string; // for Who Knows mode
  buzzerWinnerName?: string;
  teacherPlayerId?: string; // for Teacher mode
  teacherPlayerName?: string;
  scores: Record<string, number>;
  answers: Record<string, Record<number, { optionId: string; isCorrect: boolean; timestamp: string }>>;
  startedAt?: string;
  creatorUid: string;
  isMultiplayer: boolean;
  curatorReaction?: {
    type: 'correct' | 'wrong' | 'starting' | 'difficult' | 'victory';
    message: string;
    timestamp: number;
  };
}

export interface StudyRoomPresenceParticipant {
  uid: string;
  name: string;
  avatar: string;
  isOnline: boolean;
  lastSeen: string;
  micEnabled: boolean;
  cameraEnabled: boolean;
  handRaised?: boolean;
  role: 'creator' | 'member';
  score?: number;
}

export interface StudyRoom {
  id: string;
  roomId?: string;
  code: string; // e.g. SQUAD-7K4P or 7K4P9
  creatorUid: string;
  hostId: string;
  hostName: string;
  groupId: string;
  name: string;
  subjectId: SubjectId | 'all';
  topic: string;
  status: 'waiting' | 'active' | 'ended' | 'closed';
  roomType?: 'group' | 'solo_dating'; // group = only group members can join; solo_dating = open to solo users for chat & study
  groupName?: string;
  activeMode: 'study' | 'hotseat' | 'teacher' | 'whoknows' | 'feynman' | 'debate' | 'quiz' | 'friend_q';
  studyState?: {
    currentActivity: string;
    materialTitle?: string;
    materialId?: string;
    topic?: string;
  };
  callState?: StudyRoomCallState;
  activeTimer?: StudyRoomTimerState;
  activeQuiz?: StudyRoomQuizState | null;
  presence?: Record<string, StudyRoomPresenceParticipant>;
  activeQuestion?: Question | null;
  sessionStartTime?: string;
  sessionDurationMinutes?: number;
  isSessionRunning?: boolean;
  participants: Record<string, StudyRoomParticipant>;
  createdAt: string;
}

export interface StudySessionSummary {
  id: string;
  roomId?: string;
  durationMinutes: number;
  questionsAnswered: number;
  correctAnswers: number;
  mistakesCount: number;
  xpEarned: number;
  topicsStudied: string[];
  personalContribution: string;
  squadContribution: string;
  recommendedTopics: string[];
  endedAt: string;
}

export interface FriendQuestion {
  id: string;
  groupId: string;
  senderId: string;
  senderName: string;
  senderAvatar: string;
  targetUserId?: string; // empty means all group
  targetUserName?: string;
  questionText: string;
  subjectId?: SubjectId;
  topic: string;
  sourceMaterialId?: string;
  sourceMaterialTitle?: string;
  answerText?: string;
  answeredByUserId?: string;
  answeredByUserName?: string;
  answeredAt?: string;
  status: 'pending' | 'answered' | 'reviewed';
  senderReaction?: 'correct' | 'partial' | 'wrong';
  aiFeedback?: {
    score: number;
    verdict: 'Дұрыс' | 'Толық емес' | 'Қате';
    strengths: string;
    missingPoints: string;
    advice: string;
  };
  createdAt: string;
}

export interface SquadMissionContributor {
  userId: string;
  userName: string;
  userAvatar: string;
  contributionCount: number;
}

export interface SquadMission {
  id: string;
  groupId: string;
  title: string;
  description: string;
  subjectId?: SubjectId | 'all';
  targetCount: number;
  currentCount: number;
  rewardXp: number;
  completed: boolean;
  contributors: Record<string, SquadMissionContributor>;
  date: string;
  createdAt: string;
}

export interface DebateAnalysis {
  usedFacts: string[];
  missingFacts: string[];
  incorrectFacts: string[];
  conceptsNeedingRevision: string[];
  reviewQuestions: string[];
  summary: string;
}

