export interface Question {
  id: string;
  subjectId: string;
  topic?: string;
  topicId?: string;
  topicName?: string;
  question?: string;
  questionText?: string;
  options: Array<{ id: string; text: string }>;
  correctAnswer?: string;
  correctAnswerId?: string;
  explanation: string;
  difficulty?: 'easy' | 'medium' | 'hard' | 'boss' | string;
  xpReward?: number;
  comments?: any[];
  [key: string]: any;
}

export interface MicroLesson {
  id: string;
  title: string;
  subjectId: string;
  [key: string]: any;
}

export interface SquadMember {
  id: string;
  email?: string;
  name?: string;
  displayName?: string;
  avatar?: string;
  username?: string;
  bio?: string;
  selectedSubjects?: string[];
  status?: string;
  statusText?: string;
  lastSeen?: string;
  targetToday?: number;
  strongestSubject?: string;
  weakestSubject?: string;
  isCurrentUser?: boolean;
  xp?: number;
  weeklyXp?: number;
  streak?: number;
  /** Almaty day of the last rewarded study (YYYY-MM-DD), written by the server. */
  lastStudyDate?: string;
  longestStreak?: number;
  questionsToday?: number;
  totalQuestions?: number;
  correctQuestions?: number;
  accuracy?: number;
  studyMinutes?: number;
  role?: string;
  joinedAt?: string;
  currentGroupId?: string;
  [key: string]: any;
}

export interface SquadGroup {
  id: string;
  name: string;
  inviteCode: string;
  ownerId: string;
  members?: SquadMember[];
  [key: string]: any;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon?: string;
  unlockedAt?: string;
  progress?: number;
  maxProgress?: number;
}

export interface DailyMission {
  id: string;
  title: string;
  target: number;
  current: number;
  rewardXp: number;
  completed: boolean;
  claimed?: boolean;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  timestamp: string;
  avatar?: string;
}

export interface FriendChallenge {
  id: string;
  fromUserId: string;
  toUserId: string;
  status: 'pending' | 'accepted' | 'declined' | 'completed';
  subjectId: string;
  [key: string]: any;
}

export interface MistakeRecord {
  id: string;
  questionId: string;
  subjectId: string;
  questionText: string;
  options: Array<{ id: string; text: string }>;
  correctAnswer: string;
  userAnswer?: string;
  explanation: string;
  timestamp: string;
  reviewed?: boolean;
}

export interface StudySessionLog {
  id: string;
  userId: string;
  subjectId: string;
  durationMinutes: number;
  timestamp: string;
}

export type FriendStatus = 'online' | 'offline' | 'studying' | 'in_battle';

export interface Material {
  id: string;
  title: string;
  subjectId: string;
  type: string;
  url?: string;
  content?: string;
  [key: string]: any;
}

export interface FeynmanSession {
  id: string;
  topic: string;
  subjectId: string;
  durationMinutes: number;
  timestamp: string;
}

export type SubjectId = 'history' | 'math_literacy' | 'reading_literacy' | 'math' | 'physics' | 'chemistry' | 'biology' | 'geography' | 'world_history' | 'english' | 'kazakh_lang' | 'law' | 'cs' | 'kazakh_literature' | 'all';

export type EducationalGameMode = 'hotseat' | 'whoknows' | 'teacher' | 'quiz' | 'battle' | 'sprint';

export type GamePhase = 'lobby' | 'countdown' | 'question' | 'answering' | 'reveal' | 'discussion' | 'finished';

export type PeerConnectionStatus = 'new' | 'connecting' | 'connected' | 'disconnected' | 'failed' | 'closed';

export interface StudyRoomPresence {
  uid: string;
  name: string;
  avatar?: string;
  isOnline: boolean;
  lastSeen: string;
  micEnabled: boolean;
  cameraEnabled: boolean;
  handRaised?: boolean;
  role: 'creator' | 'host' | 'member';
  score?: number;
  activeSpeaker?: boolean;
  connectionStatus?: PeerConnectionStatus;
  [key: string]: any;
}

export interface StudyRoomParticipant {
  id: string;
  name: string;
  avatar?: string;
  role: 'host' | 'member';
  micEnabled: boolean;
  cameraEnabled: boolean;
  joinedAt: string;
  [key: string]: any;
}

export interface StudyRoomCallState {
  isCallActive: boolean;
  screenSharingUid?: string | null;
  spotlightUid?: string | null;
  startedAt?: string;
  maxVideoParticipants?: number;
}

export interface ActiveStudyGame {
  id: string;
  mode: EducationalGameMode;
  phase: GamePhase;
  title: string;
  currentQuestionIndex: number;
  questions: Question[];
  scores: Record<string, number>;
  roundEndsAt?: number;
  startedAt?: string;
  hotSeatUid?: string;
  teacherUid?: string;
  battlePlayers?: [string, string];
  buzzerWinnerId?: string | null;
  buzzerWinnerName?: string | null;
  buzzerTimestamp?: number | null;
  answers?: Record<string, Record<number, { optionId: string; isCorrect: boolean; timestamp: number }>>;
  reactions?: Record<string, number>;
  checkQuestion?: Question | null;
  checkAnswers?: Record<string, { optionId: string; isCorrect: boolean }>;
  tasks?: Record<string, { uid: string; taskName: string; completed: boolean }[]>;
  durationMinutes?: number;
}

export interface StudyRoomQuizState {
  id: string;
  title: string;
  gameMode: EducationalGameMode;
  courseSource?: string;
  grade?: number;
  paragraph?: string;
  questions: Question[];
  currentQuestionIndex: number;
  status?: string;
  scores: Record<string, number>;
  answers?: Record<string, Record<number, { optionId: string; isCorrect: boolean; timestamp: number }>>;
  hotSeatStudentId?: string;
  teacherStudentId?: string;
  battlePlayers?: [string, string];
  buzzerWinner?: { uid?: string; name: string; avatar: string; time?: string; timestamp?: number } | null;
  roundEndsAt?: number;
  [key: string]: any;
}

export interface StudyRoomMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderAvatar?: string;
  text: string;
  timestamp: string;
  type?: 'chat' | 'system' | 'reaction';
}

export interface StudySessionSummary {
  durationMinutes: number;
  questionsAnswered: number;
  correctAnswers: number;
  mistakesCount: number;
  gamesPlayed?: number;
  xpEarned: number;
  participantsCount?: number;
  id?: string;
  roomId?: string;
  topicsStudied?: string[];
  personalContribution?: string;
  squadContribution?: string;
  recommendedTopics?: string[];
  endedAt?: string;
  [key: string]: any;
}

export interface StudyRoom {
  id: string;
  name: string;
  subjectId: SubjectId | string;
  topic: string;
  roomType: 'group' | 'open_study' | 'solo_dating';
  groupId?: string;
  creatorUid: string;
  creatorName?: string;
  creatorAvatar?: string;
  hostId: string;
  hostName?: string;
  status: 'active' | 'closed';
  joinCode: string;
  createdAt: string;
  activeMode?: EducationalGameMode | 'study' | string;
  presence?: Record<string, StudyRoomPresence>;
  participants?: Record<string, StudyRoomParticipant>;
  callState?: StudyRoomCallState;
  activeTimer?: {
    isRunning: boolean;
    durationMinutes: number;
    startedAt?: string;
    endsAt?: string;
  };
  activeQuiz?: StudyRoomQuizState;
  activeGame?: ActiveStudyGame;
  [key: string]: any;
}
