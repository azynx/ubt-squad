import { FlowPost, CreatorProfileData, FlowComment, FlowReport, FlowResponse, FlowSessionStats } from '../types/flow';

export const FOUNDER_EMAIL = 'dalelhanali517@gmail.com';

export interface FlowDebugExclusion {
  reason: string;
  count: number;
}

export async function fetchFlowPosts(_options?: any): Promise<{ posts: FlowPost[]; exclusions?: FlowDebugExclusion[] }> {
  return { posts: [] };
}

export async function getUserFlowStats(_userId?: string): Promise<FlowSessionStats> {
  return {
    answeredCount: 0,
    correctCount: 0,
    currentCombo: 0,
    maxCombo: 0,
    xpEarned: 0
  };
}

export async function persistUserFlowAnswer(_options?: any): Promise<void> {}
// Synchronous, as SquadFlowMain uses it during render (an async stub returned a
// Promise there and crashed FLOW with "bossCandidates.map is not a function").
export function findEligibleBossQuestions(_posts: FlowPost[] = []): FlowPost[] { return []; }
export function getBossAccuracyPercent(): number { return 0; }

export async function searchFlowContent(_query: string): Promise<FlowPost[]> { return []; }

export async function fetchFlowComments(_postId: string): Promise<FlowComment[]> { return []; }
export async function addFlowComment(_postId: string, _comment: any): Promise<FlowComment> {
  return {
    id: `comm_${Date.now()}`,
    postId: _postId,
    userId: _comment.userId || 'guest',
    userName: _comment.userName || 'Student',
    text: _comment.text || '',
    createdAt: new Date().toISOString()
  };
}
export async function deleteFlowComment(_commentId: string): Promise<void> {}
export async function toggleVoteUsefulComment(_commentId: string, _userId: string): Promise<void> {}
export async function markAcceptedBestAnswer(_commentId: string, _postId: string): Promise<void> {}

export async function fetchCreatorProfile(creatorId: string): Promise<CreatorProfileData> {
  return {
    id: creatorId,
    name: 'Student',
    followersCount: 0,
    followingCount: 0,
    postsCount: 0
  };
}
export async function toggleFollowCreator(_targetId: string, _userId?: string): Promise<boolean> { return true; }
export async function fetchCreatorPosts(_creatorId: string): Promise<FlowPost[]> { return []; }
export async function hideCreatorForUser(_creatorId: string, _userId?: string): Promise<void> {}

export async function sendQuestionChallengeToFriend(_options: any): Promise<void> {}
export async function fetchFollowersList(_creatorId: string): Promise<CreatorProfileData[]> { return []; }
export async function fetchFollowingList(_creatorId: string): Promise<CreatorProfileData[]> { return []; }

export async function reportFlowPost(_report: any): Promise<void> {}
export async function createFlowPost(_post: any): Promise<FlowPost> {
  return {
    id: `post_${Date.now()}`,
    creatorId: _post.creatorId || 'guest',
    creatorName: _post.creatorName || 'Student',
    type: _post.type || 'question',
    createdAt: new Date().toISOString(),
    ..._post
  };
}

export async function checkUserAnswered(_postId: string, _userId?: string): Promise<FlowResponse | null> { return null; }
export async function submitFlowAnswer(_options: any): Promise<FlowResponse> {
  return {
    selectedOption: _options.selectedOption || '',
    isCorrect: true,
    answeredAt: new Date().toISOString()
  };
}
export async function checkPostSaved(_postId: string, _userId?: string): Promise<boolean> { return false; }
export async function toggleSaveFlowPost(_postId: string, _userId?: string): Promise<boolean> { return true; }
export async function toggleLikeFlowPost(_postId: string, _userId?: string): Promise<boolean> { return true; }
export async function toggleHardFlowPost(_postId: string, _userId?: string): Promise<boolean> { return true; }
export async function checkIsFollowing(_targetId: string, _userId?: string): Promise<boolean> { return false; }
export async function recordFlowPostSeen(_postId: string, _userId?: string): Promise<void> {}
export async function recordFlowPostSkip(_postId: string, _userId?: string): Promise<void> {}
export async function addLessPreferredTopic(_topic: string, _userId?: string): Promise<void> {}
export function getPostScoreBreakdown(_post: FlowPost): any { return {}; }

export async function fetchFlowReports(): Promise<FlowReport[]> { return []; }
export async function resolveFlowReport(_reportId: string): Promise<void> {}
export async function updateFlowPostStatus(_postId: string, _status: string): Promise<void> {}

export async function fetchVerifiedAccounts(): Promise<CreatorProfileData[]> { return []; }
export async function setAccountVerification(_userId: string, _verified: boolean, _badge?: string): Promise<void> {}
export async function searchUsersForVerification(_query: string): Promise<CreatorProfileData[]> { return []; }

export async function saveUserProfile(_user: any, _profile: any): Promise<void> {}
export function validateUsername(name: string): { valid: boolean; error?: string } {
  if (!name || name.trim().length < 3) return { valid: false, error: 'Кемінде 3 таңба' };
  return { valid: true };
}
export async function checkUsernameAvailableInDb(_name: string, _userId?: string): Promise<boolean> { return true; }
export async function validateAndCompressAvatar(file: File): Promise<string> {
  return URL.createObjectURL(file);
}
// Source of truth: GitHub azynx/ubt-squad main. If this file is missing or differs in another workspace, restore it from GitHub instead of recreating it.
