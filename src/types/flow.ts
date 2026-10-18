export type FlowPostType = 'question' | 'discussion' | 'poll' | 'tip';
export type FlowVisibility = 'public' | 'squad' | 'unlisted';

export interface FlowPost {
  id: string;
  creatorId: string;
  creatorName: string;
  creatorAvatar?: string;
  creatorRole?: string;
  type: FlowPostType;
  title?: string;
  text?: string;
  questionText?: string;
  options?: { id: string; text: string }[];
  correctAnswer?: string;
  explanation?: string;
  subjectId?: string;
  topic?: string;
  tags?: string[];
  likesCount?: number;
  commentsCount?: number;
  savesCount?: number;
  hardCount?: number;
  sharesCount?: number;
  viewsCount?: number;
  createdAt: string;
  visibility?: FlowVisibility;
  musicTrack?: FlowMusicTrack;
  [key: string]: any;
}

export interface FlowMusicTrack {
  id: string;
  title: string;
  author: string;
  url: string;
}

export interface ComboMilestone {
  combo: number;
  title: string;
  xpBonus: number;
  emoji: string;
}

export const COMBO_MILESTONES: ComboMilestone[] = [
  { combo: 3, title: 'Жалынды бастама', xpBonus: 5, emoji: '🔥' },
  { combo: 5, title: 'Тоқтаусыз серпін', xpBonus: 10, emoji: '⚡' },
  { combo: 10, title: 'Абсолютті фокус', xpBonus: 25, emoji: '🌟' },
  { combo: 20, title: 'ҰБT Жұлдызы', xpBonus: 50, emoji: '👑' },
];

export interface FlowSessionStats {
  answeredCount: number;
  correctCount: number;
  currentCombo: number;
  maxCombo: number;
  xpEarned: number;
}

export type FlowCommentType = 'text' | 'voice';

export interface FlowComment {
  id: string;
  postId: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  text: string;
  type?: FlowCommentType;
  createdAt: string;
  likesCount?: number;
  [key: string]: any;
}

export interface CreatorProfileData {
  id: string;
  name: string;
  avatar?: string;
  bio?: string;
  role?: string;
  followersCount: number;
  followingCount: number;
  postsCount: number;
  isVerified?: boolean;
  verificationBadge?: string;
  isFollowing?: boolean;
  [key: string]: any;
}

export interface FlowResponse {
  selectedOption: string;
  isCorrect: boolean;
  answeredAt: string;
}

export interface FlowReport {
  id: string;
  postId: string;
  reporterId: string;
  reason: string;
  createdAt: string;
  status: 'pending' | 'resolved';
}
