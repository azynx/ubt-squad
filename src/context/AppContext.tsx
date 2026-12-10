import {selectedStudySubjects} from '../services/studyPlanEngine';
import {studySubject} from '../data/study/subjectCatalog';
import { usePersonalStudy } from '../hooks/usePersonalStudy';
import {recordSubjectStudySession} from '../services/personalStudyService';
import { apiFetch } from '../lib/apiFetch';
import { removeUndefined } from '../utils/firestorePayload';
import { almatyDay, liveStreak } from '../utils/streak';
const memberProfile = (user: SquadMember) => Object.fromEntries(Object.entries(user).filter(([key]) => ['id', 'email', 'name', 'displayName', 'avatar', 'username', 'bio', 'selectedSubjects', 'status', 'statusText', 'lastSeen', 'targetToday', 'strongestSubject', 'weakestSubject', 'isCurrentUser', 'xp', 'weeklyXp', 'streak', 'questionsToday', 'totalQuestions', 'correctQuestions', 'accuracy', 'studyMinutes'].includes(key)));
import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { newMessageId, sendChat, watchChat } from '../features/chat/chatStore';
import confetti from 'canvas-confetti';
import {
  User as FirebaseUser,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signOut,
  sendPasswordResetEmail,
  sendEmailVerification,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  collection,
  onSnapshot,
  query,
  where,
  getDocs,
  deleteDoc,
  increment
} from 'firebase/firestore';

import {
  auth,
  db,
  googleProvider,
  appleProvider,
  handleFirestoreError,
  OperationType,
  isQuotaExceededError,
  isFirestoreQuotaExceeded,
  setFirestoreQuotaExceeded,
  AuthStage,
  AuthStageError,
  getFriendlyAuthErrorMessage
} from '../lib/firebase';

export function normalizeEmail(email: string): string {
  return email ? email.trim().toLowerCase() : '';
}

// Last confirmed profile of the student signed in on this device. UI only:
// it lets the cabinet open as soon as Firebase restores the session, while the
// Firestore profile refreshes in the background. Never an auth signal.
const PROFILE_CACHE_KEY = 'ubt_profile_cache_v1';

function readCachedProfile(uid: string): (SquadMember & { currentGroupId?: string }) | null {
  try {
    const raw = localStorage.getItem(PROFILE_CACHE_KEY);
    if (!raw) return null;
    const cached = JSON.parse(raw);
    return cached && cached.id === uid ? cached : null;
  } catch {
    return null;
  }
}

function writeCachedProfile(profile: SquadMember): void {
  try {
    localStorage.setItem(PROFILE_CACHE_KEY, JSON.stringify(profile));
  } catch {}
}

function clearCachedProfile(): void {
  try {
    localStorage.removeItem(PROFILE_CACHE_KEY);
  } catch {}
}

/** True when this device has a signed-in student from an earlier visit (UI hint only). */
export function hasRememberedSession(): boolean {
  try {
    return localStorage.getItem('ubt_auth_hint') === '1' || !!localStorage.getItem(PROFILE_CACHE_KEY);
  } catch {
    return false;
  }
}
import {
  Question,
  SquadGroup,
  SquadMember,
  Achievement,
  DailyMission,
  ChatMessage,
  FriendChallenge,
  MistakeRecord,
  StudySessionLog,
  FriendStatus,
  Material,
  FeynmanSession
} from '../types';
import { historyQuestions } from '../data/historyQuestions';
import { mathQuestions } from '../data/mathQuestions';
import { initialAchievements } from '../data/initialState';
import { watchAccessibleMaterials } from '../services/materialsService';
import {
  getAllQuestionsAsQuizFormat,
  saveCanonicalQuestion,
  deleteCanonicalQuestion
} from '../services/questionRepository';
import { normalizeLegacyQuestion } from '../types/canonicalQuestion';
import { recordQuestionAttempt, recordMistakeReview } from '../services/learningEventService';
import { LearningEventSource } from '../types/learningEvent';

interface XpNotification {
  id: string;
  amount: number;
  message: string;
}

interface AppContextType extends Omit<ReturnType<typeof usePersonalStudy>, 'dailyMission'> {
  recordPersonalStudySession: (subjectId:string,minutes:number)=>Promise<{rewardError?:string}>;
  // Auth state
  firebaseUser: FirebaseUser | null;
  authLoading: boolean;
  currentUser: SquadMember;
  isAuthenticated: boolean;
  profileSetupError: string | null;
  isProfileSetupFailed: boolean;

  // Group state
  currentGroup: SquadGroup;
  group: SquadGroup; // alias for compatibility
  myGroups: SquadGroup[];
  friends: SquadMember[]; // members in current group excluding me
  allMembers: SquadMember[]; // all members in current group

  // Data collections
  questions: Question[];
  materials: Material[];
  materialsError: string | null;
  reloadMaterials: () => void;
  mistakes: MistakeRecord[];
  achievements: Achievement[];
  dailyMission: DailyMission;
  chatMessages: ChatMessage[];
  challenges: FriendChallenge[];
  studyLogs: StudySessionLog[];
  feynmanSessions: FeynmanSession[];

  // Navigation & UI state
  activeTab: string;
  setActiveTab: (tab: string) => void;
  selectedSubject: 'history' | 'math' | null;
  setSelectedSubject: (sub: 'history' | 'math' | null) => void;
  xpNotifications: XpNotification[];

  // Auth & Profile Actions
  loginWithEmail: (email: string, pass: string) => Promise<void>;
  registerWithEmail: (email: string, pass: string, name: string, avatar: string, inviteCode?: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  loginWithApple: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  logout: () => Promise<void>;
  retryProfileSetup: () => Promise<void>;
  updateMyProfile: (data: Partial<SquadMember>) => Promise<void>;
  updateMyStatus: (status: FriendStatus, statusText?: string) => Promise<void>;

  // Group Actions
  createGroup: (name: string, inviteCode?: string, daysUntilUbt?: number) => Promise<string>;
  joinGroupByCode: (inviteCode: string) => Promise<boolean>;
  leaveCurrentGroup: () => Promise<void>;
  updateGroupSettings: (settingsOrName: { name?: string; daysUntilUbt?: number; inviteCode?: string } | string, daysUntilUbt?: number) => Promise<void>;
  regenerateInviteCode: () => Promise<string>;

  // Learning Actions
  answerQuestion: (
    questionId: string,
    optionId: string,
    timeSpentSeconds: number,
    currentQuestionObj?: Question,
    sourceOverride?: LearningEventSource
  ) => { isCorrect: boolean; xpGained: number; explanation: string };
  addQuestion: (question: Omit<Question, 'id' | 'comments'>) => Promise<void>;
  deleteQuestion: (questionId: string) => Promise<void>;
  addQuestionComment: (questionId: string, text: string) => Promise<void>;
  resolveMistake: (mistakeId: string) => Promise<void>;
  deleteMistake: (mistakeId: string) => Promise<void>;

  // Material Actions
  addMaterial: (material: Omit<Material, 'id' | 'createdAt' | 'createdBy' | 'creatorName'>) => Promise<void>;
  deleteMaterial: (materialId: string) => Promise<void>;

  // Feynman & Study Actions
  saveFeynmanSession: (session: Omit<FeynmanSession, 'id' | 'createdAt' | 'userId' | 'userName'>) => Promise<void>;
  logStudySession: (durationMinutes: number, mode: '25/5' | '50/10' | 'custom') => Promise<void>;
  recordStudySession: (durationMinutes: number) => Promise<void>;

  // Social & Chat Actions
  sendChatMessage: (text: string, replyToId?: string, replyToText?: string) => Promise<void>;
  deleteChatMessage: (messageId: string) => Promise<void>;
  sendQuestionToFriend: (questionId: string, toFriendId: string, note: string) => Promise<void>;
  resolveChallenge: (challengeId: string) => Promise<void>;

  // Rewards & Celebration
  triggerCelebration: () => void;
  addXpNotification: (amount: number, message: string) => void;
  completeDailyMission: () => Promise<void>;
  /** XP for a finished one-minute lesson of «Пәндер» (paid once per lesson) and for its tests. */
  rewardSubjectLesson: (subjectId: string, blockId: string) => void;
  rewardSubjectTest: (subjectId: string, testId: string, correct: number, total: number) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const DEFAULT_GROUP: SquadGroup = {
  id: 'group-koktuma',
  name: 'ҰБТ SQUAD — Көктұма',
  subtitle: 'Бірге дайындал. Бірге өс. Бірге ҰБТ-дан өт.',
  inviteCode: 'KOKTUMA-26',
  ownerId: 'system',
  daysUntilUbt: 120,
  targetXp: 100000,
  currentXp: 42350,
  createdAt: '2026-09-01'
};

const DEFAULT_USER: SquadMember = {
  id: 'guest',
  name: 'Студент',
  avatar: '🐺',
  status: 'online',
  statusText: 'ҰБТ-ға дайындалып жатырмын',
  xp: 0,
  weeklyXp: 0,
  streak: 1,
  questionsToday: 0,
  targetToday: 30,
  totalQuestions: 0,
  correctQuestions: 0,
  accuracy: 0,
  studyMinutes: 0,
  strongestSubject: 'Қазақстан тарихы',
  weakestSubject: 'Математикалық сауаттылық',
  isCurrentUser: true,
  role: 'member'
};

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [profileSetupError, setProfileSetupError] = useState<string | null>(null);
  const inFlightProfileSyncRef = React.useRef<Map<string, Promise<SquadMember & { currentGroupId?: string }>>>(new Map());

  // User and Group state
  const [currentUser, setCurrentUser] = useState<SquadMember>(DEFAULT_USER);
  const [currentGroup, setCurrentGroup] = useState<SquadGroup>(DEFAULT_GROUP);
  const [myGroups, setMyGroups] = useState<SquadGroup[]>([DEFAULT_GROUP]);
  const [allMembers, setAllMembers] = useState<SquadMember[]>([]);

  // Core Data
  const [questions, setQuestions] = useState<Question[]>([...historyQuestions, ...mathQuestions]);
  const [materials, setMaterials] = useState<Material[]>([]);
  const [materialsScope,setMaterialsScope]=useState('');
  const [materialsError,setMaterialsError]=useState<string|null>(null);
  const [materialsRevision,setMaterialsRevision]=useState(0);
  const [mistakes, setMistakes] = useState<MistakeRecord[]>([]);
  const [achievements, setAchievements] = useState<Achievement[]>(initialAchievements);
  const study = usePersonalStudy(firebaseUser?.uid, currentUser.id === firebaseUser?.uid ? currentUser.selectedSubjects || [] : []);
  const { dailyMission } = study;
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [challenges, setChallenges] = useState<FriendChallenge[]>([]);
  const [studyLogs, setStudyLogs] = useState<StudySessionLog[]>([]);
  const [feynmanSessions, setFeynmanSessions] = useState<FeynmanSession[]>([]);

  // Navigation & UI
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [selectedSubject, setSelectedSubject] = useState<'history' | 'math' | null>(null);
  const [xpNotifications, setXpNotifications] = useState<XpNotification[]>([]);

  const addXpNotification = useCallback((amount: number, message: string) => {
    const id = Date.now().toString() + Math.random();
    setXpNotifications((prev) => [...prev, { id, amount, message }]);
    setTimeout(() => {
      setXpNotifications((prev) => prev.filter((n) => n.id !== id));
    }, 3500);
  }, []);

  const triggerCelebration = useCallback(() => {
    try {
      confetti({
        particleCount: 75,
        spread: 70,
        origin: { y: 0.6 }
      });
    } catch (e) {
      console.log('Confetti effect skipped', e);
    }
  }, []);

  // Idempotent user profile synchronization & restoration
  const executeProfileSync = async (
    user: FirebaseUser,
    initialRegistrationData?: {
      name?: string;
      avatar?: string;
      preferredInviteCode?: string;
    }
  ): Promise<SquadMember & { currentGroupId?: string }> => {
    const userDocRef = doc(db, 'users', user.uid);
    const userEmail = normalizeEmail(user.email || '');
    const isFounder = userEmail === 'dalelhanali517@gmail.com' && !!user.emailVerified;

    let userDocSnap = null;
    try {
      userDocSnap = await getDoc(userDocRef);
    } catch (getErr) {
      console.warn('[auth:profile] Fetch profile note, will attempt init if needed:', getErr);
    }

    if (userDocSnap && userDocSnap.exists()) {
      const data = userDocSnap.data();
      const userProfile: SquadMember & { currentGroupId?: string } = {
        id: user.uid,
        name: data.displayName || data.name || user.displayName || 'Сквад мүшесі',
        avatar: data.avatar || '🐺',
        email: userEmail,
        username: data.username || (isFounder ? 'ali' : (data.displayName || user.displayName || 'user').toLowerCase().replace(/[^a-z0-9_]/g, '')),
        bio: data.bio || data.statusText || (isFounder ? 'ҰБТ SQUAD негізін қалаушы 👑' : 'ҰБТ-ға бірге дайындалайық ⚡'),
        createdAt: data.createdAt,
        selectedSubjects: data.selectedSubjects || ['Математикалық сауаттылық', 'Қазақстан тарихы'],
        isVerified: isFounder ? true : (data.isVerified || false),
        verificationType: isFounder ? 'founder' : (data.verificationType || undefined),
        verifiedAt: isFounder ? (data.verifiedAt || '2026-01-01T00:00:00Z') : data.verifiedAt,
        verifiedBy: isFounder ? 'System' : data.verifiedBy,
        creatorReputation: data.creatorReputation || 0,
        status: 'online',
        statusText: data.statusText || 'Оқуға дайын',
        xp: data.xp || 0,
        weeklyXp: data.weeklyXp || 0,
        streak: liveStreak(data),
        questionsToday: data.questionsToday || 0,
        targetToday: data.targetToday || 30,
        totalQuestions: data.totalQuestions || 0,
        correctQuestions: data.correctQuestions || 0,
        accuracy: data.accuracy || 0,
        studyMinutes: data.studyMinutes || 0,
        strongestSubject: data.strongestSubject || 'Қазақстан тарихы',
        weakestSubject: data.weakestSubject || 'Математикалық сауаттылық',
        isCurrentUser: true,
        role: data.role || (isFounder ? 'owner' : 'member'),
        isAdmin: isFounder || data.isAdmin || false,
        currentGroupId: data.currentGroupId
      };

      const updates: Record<string, any> = {};
      if (initialRegistrationData?.name && initialRegistrationData.name.trim() && data.name !== initialRegistrationData.name.trim()) {
        const cleanName = initialRegistrationData.name.trim();
        updates.name = cleanName;
        updates.displayName = cleanName;
        userProfile.name = cleanName;
      }
      if (initialRegistrationData?.avatar && data.avatar !== initialRegistrationData.avatar) {
        updates.avatar = initialRegistrationData.avatar;
        userProfile.avatar = initialRegistrationData.avatar;
      }
      if (isFounder && (!data.isVerified || data.verificationType !== 'founder' || !data.username)) {
        updates.isVerified = true;
        updates.verificationType = 'founder';
        updates.username = data.username || 'ali';
        updates.verifiedAt = data.verifiedAt || new Date().toISOString();
        updates.verifiedBy = 'System';
      }
      // The founder tries every locked feature: plenty of XP (so plenty of Алтын: 1 per 10 XP),
      // a long day streak and solid test stats. Total XP only, so weekly leaderboards stay fair.
      if (isFounder) {
        const FOUNDER_XP = 1_000_000;
        const FOUNDER_STREAK = 365;
        if (!(Number(data.xp) >= FOUNDER_XP)) { updates.xp = FOUNDER_XP; userProfile.xp = FOUNDER_XP; }
        if (!(Number(data.streak) >= FOUNDER_STREAK) || data.lastStudyDate !== almatyDay()) {
          updates.streak = Math.max(FOUNDER_STREAK, Number(data.streak) || 0);
          updates.lastStudyDate = almatyDay();
          updates.longestStreak = Math.max(Number(data.longestStreak) || 0, updates.streak);
          userProfile.streak = updates.streak;
        }
        if (!(Number(data.totalQuestions) >= 1_000)) {
          updates.totalQuestions = 1_000;
          updates.correctQuestions = 950;
          updates.accuracy = 95;
          Object.assign(userProfile, { totalQuestions: 1_000, correctQuestions: 950, accuracy: 95 });
        }
      }
      updates.status = 'online';
      updates.lastSeen = new Date().toISOString();

      // Presence fields are a background write: the profile is already known,
      // so a returning student does not wait for a Firestore round trip.
      const profileWrite = updateDoc(userDocRef, updates).catch((e) => {
        console.warn('[auth:profile] Update profile note:', e);
      });
      if (initialRegistrationData) await profileWrite;

      setProfileSetupError(null);
      return userProfile;
    }

    // Initialize document adhering strictly to firestore.rules
    const preferredName = initialRegistrationData?.name?.trim() || user.displayName?.trim() || (userEmail ? userEmail.split('@')[0] : 'Сквад мүшесі');
    const preferredAvatar = initialRegistrationData?.avatar || '🐺';

    const initialProfile: SquadMember = {
      id: user.uid,
      createdAt: new Date().toISOString(),
      name: preferredName,
      avatar: preferredAvatar,
      email: userEmail,
      status: 'online',
      statusText: 'Жаңа сквад мүшесі',
      xp: 200,
      weeklyXp: 200,
      streak: 1,
      questionsToday: 0,
      targetToday: 30,
      totalQuestions: 0,
      correctQuestions: 0,
      accuracy: 0,
      studyMinutes: 0,
      strongestSubject: 'Қазақстан тарихы',
      weakestSubject: 'Математикалық сауаттылық',
      isCurrentUser: true,
      role: 'member'
    };

    const initialPayload = {
      ...initialProfile,
      displayName: preferredName,
      createdAt: new Date().toISOString()
    };

    try {
      await setDoc(userDocRef, initialPayload);
    } catch (setErr) {
      // If concurrent write created it, verify
      const recheck = await getDoc(userDocRef).catch(() => null);
      if (recheck && recheck.exists()) {
        const d = recheck.data();
        setProfileSetupError(null);
        return {
          ...initialProfile,
          name: d.displayName || d.name || initialProfile.name,
          avatar: d.avatar || initialProfile.avatar,
          xp: d.xp ?? initialProfile.xp,
          weeklyXp: d.weeklyXp ?? initialProfile.weeklyXp
        };
      }
      throw setErr;
    }

    setProfileSetupError(null);
    return initialProfile;
  };

  const syncUserProfile = async (
    user: FirebaseUser,
    initialRegistrationData?: {
      name?: string;
      avatar?: string;
      preferredInviteCode?: string;
    }
  ): Promise<SquadMember & { currentGroupId?: string }> => {
    const existingPromise = inFlightProfileSyncRef.current.get(user.uid);
    if (existingPromise && !initialRegistrationData) {
      return existingPromise;
    }
    const syncPromise = executeProfileSync(user, initialRegistrationData).finally(() => {
      inFlightProfileSyncRef.current.delete(user.uid);
    });
    inFlightProfileSyncRef.current.set(user.uid, syncPromise);
    return syncPromise;
  };

  // 1. Firebase Auth listener & initial profile
  useEffect(() => {
    // Resolve pending iOS/mobile redirect sign-in (Google or Apple/iCloud) smoothly on return
    getRedirectResult(auth)
      .then(async (result) => {
        if (result?.user) {
          try {
            const userProfile = await syncUserProfile(result.user);
            setCurrentUser(userProfile);
          } catch (profileErr) {
            console.warn('[auth:profile] Redirect sign-in profile sync note:', profileErr);
          }
          addXpNotification(50, 'Сәтті кірдіңіз!');
        }
      })
      .catch((err) => {
        console.warn('[auth:redirect] Redirect check note:', err?.code || err);
      });

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (user) {
        // A returning student on this device opens the cabinet from the last
        // known profile at once; Firestore refreshes it right after.
        const cachedProfile = readCachedProfile(user.uid);
        if (cachedProfile) {
          setCurrentUser(cachedProfile);
          setProfileSetupError(null);
          setAuthLoading(false);
        }
        try {
          // [auth:profile] Idempotent profile setup & restoration
          const userProfile = await syncUserProfile(user);
          setCurrentUser(userProfile);
          setProfileSetupError(null);
          // The first screen needs only the profile; groups load in the background.
          setAuthLoading(false);
          void loadGroupsInBackground(user, userProfile);
        } catch (err: any) {
          console.error('[auth:profile] Error fetching/syncing user profile:', err);
          const friendly = getFriendlyAuthErrorMessage(
            err instanceof AuthStageError
              ? err
              : new AuthStageError('profile', err?.message || 'Profile sync error', {
                  code: err?.code || 'profile/setup-failed',
                  originalError: err,
                  isAuthAccountCreated: true
                })
          );
          setProfileSetupError(friendly.message);
        }
      } else {
        try {
          if (typeof localStorage !== 'undefined') localStorage.removeItem('ubt_telegram_user');
        } catch {}
        clearCachedProfile();
        setCurrentUser(DEFAULT_USER);
        setProfileSetupError(null);
      }
      setAuthLoading(false);
    });

    async function loadGroupsInBackground(
      user: FirebaseUser,
      userProfile: SquadMember & { currentGroupId?: string }
    ) {
        try {
          // [auth:group] Default squad membership, the stored group and owned
          // groups are independent requests, so they run side by side.
          const membership = writeMembership(DEFAULT_GROUP.id, user.uid, 'member', DEFAULT_GROUP.inviteCode)
            .catch((groupErr) => console.warn('[auth:group] Default squad membership note:', groupErr));

          const ownedGroups = (async () => {
            try {
              const ownerQuery = query(collection(db, 'groups'), where('ownerId', '==', user.uid));
              const ownerDocs = await getDocs(ownerQuery);
              const userGroups: SquadGroup[] = [];
              ownerDocs.forEach((d) => {
                userGroups.push({ id: d.id, ...(d.data() as Omit<SquadGroup, 'id'>) });
              });
              if (userGroups.length > 0) {
                setMyGroups((prev) => {
                  const combined = [...userGroups];
                  prev.forEach((p) => {
                    if (!combined.some((c) => c.id === p.id)) combined.push(p);
                  });
                  return combined;
                });
              }
            } catch (e) {}
          })();

          // Check if user has a stored currentGroupId in Firestore
          if (userProfile.currentGroupId) {
            const grpDoc = await getDoc(doc(db, 'groups', userProfile.currentGroupId)).catch(() => null);
            if (grpDoc && grpDoc.exists()) {
              const grpData = { id: grpDoc.id, ...(grpDoc.data() as Omit<SquadGroup, 'id'>) };
              setCurrentGroup(grpData);
              if (typeof localStorage !== 'undefined') {
                localStorage.setItem('ubt_current_group_id', grpData.id);
              }
            }
          }

          // Check for pending invite code in URL or localStorage
          const urlParams = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
          const urlCode = urlParams?.get('join') || urlParams?.get('code');
          const pendingCode = urlCode || (typeof localStorage !== 'undefined' ? localStorage.getItem('ubt_pending_invite_code') : null);

          if (pendingCode) {
            const cleanCode = pendingCode.trim().toUpperCase();
            if (typeof localStorage !== 'undefined') localStorage.removeItem('ubt_pending_invite_code');
            if (urlCode && typeof window !== 'undefined') {
              window.history.replaceState({}, document.title, window.location.pathname);
            }
            // Join only after the default squad membership is written, as before.
            void membership.then(() => setTimeout(() => {
              joinGroupByCode(cleanCode).catch((e) => console.warn('[auth:group] Pending join note:', e));
            }, 300));
          } else if (!userProfile.currentGroupId) {
            // Check localStorage for saved current group
            const savedGroupId = typeof localStorage !== 'undefined' ? localStorage.getItem('ubt_current_group_id') : null;
            if (savedGroupId && savedGroupId !== DEFAULT_GROUP.id) {
              const grpDoc = await getDoc(doc(db, 'groups', savedGroupId)).catch(() => null);
              if (grpDoc && grpDoc.exists()) {
                const grpData = { id: grpDoc.id, ...(grpDoc.data() as Omit<SquadGroup, 'id'>) };
                setCurrentGroup(grpData);
              }
            }
          }

          await Promise.all([membership, ownedGroups]);
        } catch (e) {
          console.warn('[auth:group] Background group load note:', e);
        }
    }

    return () => unsubscribe();
  }, []);

  // Keep the device profile cache in step with the live profile (XP, avatar, subjects).
  useEffect(() => {
    if (!firebaseUser || profileSetupError || currentUser.id !== firebaseUser.uid) return;
    writeCachedProfile(currentUser);
  }, [currentUser, firebaseUser, profileSetupError]);

  // Real-time listener for currentGroup document changes (XP, name, target, etc.)
  useEffect(() => {
    if (!currentGroup?.id) return;

    const unsubscribe = onSnapshot(
      doc(db, 'groups', currentGroup.id),
      (docSnap) => {
        if (docSnap.exists()) {
          const groupData = { id: docSnap.id, ...(docSnap.data() as Omit<SquadGroup, 'id'>) };
          setCurrentGroup(groupData);
        }
      },
      (error) => {
        console.warn('Group listener note:', error.message);
      }
    );

    return () => unsubscribe();
  }, [currentGroup?.id]);

  // 2. Presence heartbeat & clean up (throttled & quota-safe)
  useEffect(() => {
    if (!firebaseUser) return;
    if (isFirestoreQuotaExceeded()) return;

    // Throttle heartbeat to once every 5 minutes to conserve Firestore free quota limits
    const interval = setInterval(async () => {
      if (isFirestoreQuotaExceeded()) return;
      const nowIso = new Date().toISOString();
      try {
        await updateDoc(doc(db, 'users', firebaseUser.uid), {
          lastSeen: nowIso,
          status: 'online'
        });
        if (currentGroup?.id) {
          await updateDoc(doc(db, 'groups', currentGroup.id, 'members', firebaseUser.uid), {
            lastSeen: nowIso,
            status: 'online'
          }).catch((e) => {
            if (isQuotaExceededError(e)) setFirestoreQuotaExceeded(true);
          });
        }
      } catch (err) {
        if (isQuotaExceededError(err)) {
          setFirestoreQuotaExceeded(true);
        }
      }
    }, 5 * 60 * 1000);

    const handleBeforeUnload = () => {
      if (isFirestoreQuotaExceeded()) return;
      try {
        updateDoc(doc(db, 'users', firebaseUser.uid), {
          status: 'offline',
          lastSeen: new Date().toISOString()
        }).catch((e) => {
          if (isQuotaExceededError(e)) setFirestoreQuotaExceeded(true);
        });
        if (currentGroup?.id) {
          updateDoc(doc(db, 'groups', currentGroup.id, 'members', firebaseUser.uid), {
            status: 'offline',
            lastSeen: new Date().toISOString()
          }).catch((e) => {
            if (isQuotaExceededError(e)) setFirestoreQuotaExceeded(true);
          });
        }
      } catch (e) {}
    };
    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      clearInterval(interval);
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [firebaseUser, currentGroup?.id]);

  // 3. Real-time Group Members & Accurate Real Presence
  useEffect(() => {
    if (!currentGroup?.id) return;

    const membersRef = collection(db, 'groups', currentGroup.id, 'members');
    const unsubscribe = onSnapshot(
      membersRef,
      (snapshot) => {
        if (!snapshot.empty) {
          const membersList: SquadMember[] = [];
          snapshot.forEach((docSnap) => {
            const data = docSnap.data();
            const lastSeenMs = data.lastSeen ? new Date(data.lastSeen).getTime() : 0;
            const isRecentlyActive = docSnap.id === firebaseUser?.uid || (Date.now() - lastSeenMs < 3 * 60 * 1000);
            const liveStatus: FriendStatus = (data.status === 'offline' || !isRecentlyActive) ? 'offline' : (data.status as FriendStatus || 'online');

            membersList.push({
              id: docSnap.id,
              name: data.displayName || data.name || 'Студент',
              avatar: data.avatar || '🐺',
              status: liveStatus,
              statusText: data.statusText || '',
              xp: data.xp || 0,
              weeklyXp: data.weeklyXp || 0,
              streak: liveStreak(data),
              questionsToday: data.questionsToday || 0,
              targetToday: data.targetToday || 30,
              totalQuestions: data.totalQuestions || 0,
              correctQuestions: data.correctQuestions || 0,
              accuracy: data.accuracy || 0,
              studyMinutes: data.studyMinutes || 0,
              strongestSubject: data.strongestSubject || 'Қазақстан тарихы',
              weakestSubject: data.weakestSubject || 'Математикалық сауаттылық',
              role: data.role || 'member',
              lastSeen: data.lastSeen
            });
          });
          setAllMembers(membersList);
        } else {
          // If no members in subcollection yet, use current user
          setAllMembers(firebaseUser ? [currentUser] : []);
        }
      },
      (error) => {
        console.warn('Group members listener note:', error.message);
      }
    );

    return () => unsubscribe();
  }, [currentGroup?.id, firebaseUser?.uid]);

  // 4. Real-time Chat Messages Listener
  // Waits for sign-in and retries: a listener started before the membership existed
  // used to fail once and stay dead, so sent messages never showed up.
  useEffect(() => {
    if (!currentGroup?.id || !firebaseUser?.uid) {
      setChatMessages([]);
      return;
    }
    const groupId = currentGroup.id;
    return watchChat(
      { kind: 'group', id: groupId },
      (items) => setChatMessages(items.map((m) => ({
        id: m.id,
        groupId,
        senderId: m.senderId,
        senderName: m.senderName,
        senderAvatar: m.senderAvatar,
        text: m.text,
        timestamp: m.sentAt ? new Date(m.sentAt).toLocaleTimeString('kk-KZ', { hour: '2-digit', minute: '2-digit' }) : 'Жаңа ғана',
        replyToId: m.replyToId,
        replyToText: m.replyToText,
      } as ChatMessage))),
      () => {},
    );
  }, [currentGroup?.id, firebaseUser?.uid]);

  // 5. Unified Questions loader via questionRepository (deduplicated canonical + legacy)
  useEffect(() => {
    let isMounted = true;

    async function loadUnified() {
      try {
        const unifiedQuizQuestions = await getAllQuestionsAsQuizFormat();
        if (isMounted && unifiedQuizQuestions.length > 0) {
          setQuestions(unifiedQuizQuestions);
        }
      } catch (err) {
        console.warn('Unified questions load note:', err);
      }
    }

    loadUnified();

    // Listen to changes in legacy collection for real-time legacy sync
    const questionsRef = collection(db, 'questions');
    const unsubscribe = onSnapshot(
      questionsRef,
      () => {
        loadUnified();
      },
      (error) => {
        console.warn('Questions listener note:', error.message);
      }
    );

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, [firebaseUser]);

  // 6. User Mistakes listener
  useEffect(() => {
    if (!firebaseUser) {
      setMistakes([]);
      return;
    }

    const mistakesRef = collection(db, 'users', firebaseUser.uid, 'mistakes');
    const unsubscribe = onSnapshot(
      mistakesRef,
      (snapshot) => {
        const list: MistakeRecord[] = [];
        snapshot.forEach((docSnap) => {
          list.push({
            id: docSnap.id,
            ...(docSnap.data() as Omit<MistakeRecord, 'id'>)
          });
        });
        setMistakes(list);
      },
      (error) => {
        console.warn('Mistakes listener note:', error.message);
      }
    );

    return () => unsubscribe();
  }, [firebaseUser]);

  // 7. Materials are independent of preparation evidence and Planner.
  useEffect(() => {
    setMaterials([]);setMaterialsError(null);
    const uid=firebaseUser?.uid;
    setMaterialsScope(`${uid || ''}:${currentGroup?.id || ''}`);
    if(!uid||auth.currentUser?.uid!==uid)return;
    return watchAccessibleMaterials(uid,currentGroup?.id,feed=>{
      setMaterials(feed.materials);
      setMaterialsError(Object.values(feed.errors).join(' / ')||null);
    });
  }, [firebaseUser?.uid,currentGroup?.id,materialsRevision]);

  // 8. Feynman Sessions listener
  useEffect(() => {
    if (!firebaseUser) {
      setFeynmanSessions([]);
      return;
    }

    const q = query(collection(db, 'feynmanSessions'), where('userId', '==', firebaseUser.uid));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list: FeynmanSession[] = [];
        snapshot.forEach((docSnap) => {
          list.push({
            id: docSnap.id,
            ...(docSnap.data() as Omit<FeynmanSession, 'id'>)
          });
        });
        setFeynmanSessions(list);
      },
      (error) => {
        console.warn('Feynman sessions listener note:', error.message);
      }
    );

    return () => unsubscribe();
  }, [firebaseUser]);

  // Auth Functions
  const loginWithEmail = async (email: string, pass: string) => {
    const cleanEmail = normalizeEmail(email);
    // Never trim or mutate password
    if (!cleanEmail || !pass) {
      throw new AuthStageError('firebase', 'Email мен құпиясөзді толық енгізіңіз', {
        code: 'auth/invalid-credential',
        isAuthAccountCreated: false
      });
    }

    try {
      await signInWithEmailAndPassword(auth, cleanEmail, pass);
    } catch (firebaseErr: any) {
      const code = firebaseErr?.code || 'auth/unknown';
      console.error('[auth:firebase] Login failed:', code, firebaseErr);
      throw new AuthStageError('firebase', firebaseErr.message || 'Login failed', {
        code,
        originalError: firebaseErr,
        isAuthAccountCreated: false
      });
    }
    addXpNotification(20, 'Штабқа қош келдіңіз! 🔥');
  };

  const registerWithEmail = async (
    email: string,
    pass: string,
    name: string,
    avatar: string,
    inviteCode?: string
  ) => {
    const cleanEmail = normalizeEmail(email);
    // Never trim or mutate password
    if (!cleanEmail || !pass) {
      throw new AuthStageError('firebase', 'Email мен құпиясөзді толық енгізіңіз', {
        code: 'auth/invalid-credential',
        isAuthAccountCreated: false
      });
    }
    if (pass.length < 6) {
      throw new AuthStageError('firebase', 'Құпиясөз кемінде 6 таңбадан тұруы керек', {
        code: 'auth/weak-password',
        isAuthAccountCreated: false
      });
    }

    let cred: any;

    // Stage 1: [auth:firebase]
    try {
      cred = await createUserWithEmailAndPassword(auth, cleanEmail, pass);
    } catch (firebaseErr: any) {
      const code = firebaseErr?.code || 'auth/unknown';
      console.error('[auth:firebase] Registration failed:', code, firebaseErr);
      throw new AuthStageError('firebase', firebaseErr.message || 'Registration failed', {
        code,
        originalError: firebaseErr,
        isAuthAccountCreated: false
      });
    }

    const user = cred.user;
    // The address must be real: the app waits for its confirmation (src/features/auth/VerifyEmailGate.tsx).
    try {
      if (localStorage.getItem('ubt_ui_locale') === 'en') auth.languageCode = 'en';
      else if (localStorage.getItem('ubt_landing_language') === 'ru') auth.languageCode = 'ru';
    } catch { /* default language */ }
    sendEmailVerification(user).catch((e) => console.warn('[auth:verify] Verification e-mail note:', e?.code || e));

    // Stage 2: [auth:profile]
    // Registration must distinguish AUTH ACCOUNT CREATED vs PROFILE SETUP FAILED
    let userProfile: SquadMember;
    try {
      userProfile = await syncUserProfile(user, {
        name: name.trim(),
        avatar: avatar,
        preferredInviteCode: inviteCode?.trim()
      });
      setCurrentUser(userProfile);
      setProfileSetupError(null);
    } catch (profileErr: any) {
      console.error('[auth:profile] Profile setup failed after auth account creation:', profileErr);
      const friendly = getFriendlyAuthErrorMessage(
        new AuthStageError('profile', profileErr?.message || 'Profile setup failed', {
          code: profileErr?.code || 'profile/setup-failed',
          originalError: profileErr,
          isAuthAccountCreated: true
        })
      );
      setProfileSetupError(friendly.message);
      throw new AuthStageError(
        'profile',
        'AUTH ACCOUNT CREATED: Аккаунт сәтті жасалды! Бірақ профильді дерекқорға баптау сәтсіз аяқталды [auth:profile]. Төмендегі «Қайта баптау» түймесін басыңыз.',
        {
          code: profileErr?.code || 'profile/setup-failed',
          originalError: profileErr,
          isAuthAccountCreated: true
        }
      );
    }

    // Stage 3: [auth:group]
    // Group join failure must NOT make account registration fail!
    try {
      const cleanInviteCode = inviteCode?.trim();
      if (cleanInviteCode) {
        await joinGroupByCode(cleanInviteCode);
      } else {
        await writeMembership(DEFAULT_GROUP.id, user.uid, 'member', DEFAULT_GROUP.inviteCode);
      }
    } catch (groupErr) {
      console.warn('[auth:group] Group join warning during registration (non-fatal):', groupErr);
    }

    addXpNotification(200, 'Тіркелу құтты болсын! +200 XP сыйлық!');
    triggerCelebration();
  };

  const retryProfileSetup = async () => {
    const user = auth.currentUser;
    if (!user) {
      throw new AuthStageError('firebase', 'Жүйеде белсенді қолданушы сессиясы жоқ. Қайта кіріңіз.', {
        code: 'auth/no-current-user',
        isAuthAccountCreated: false
      });
    }
    try {
      const userProfile = await syncUserProfile(user);
      setCurrentUser(userProfile);
      setProfileSetupError(null);
      try {
        await writeMembership(DEFAULT_GROUP.id, user.uid, 'member', DEFAULT_GROUP.inviteCode);
      } catch (groupErr) {
        console.warn('[auth:group] Retry group membership note:', groupErr);
      }
      addXpNotification(50, 'Профиль сәтті бапталды!');
    } catch (profileErr: any) {
      console.error('[auth:profile] Retry profile setup failed:', profileErr);
      const friendly = getFriendlyAuthErrorMessage(
        new AuthStageError('profile', profileErr?.message || 'Retry failed', {
          code: profileErr?.code || 'profile/setup-failed',
          originalError: profileErr,
          isAuthAccountCreated: true
        })
      );
      setProfileSetupError(friendly.message);
      throw new AuthStageError(
        'profile',
        friendly.message,
        {
          code: profileErr?.code || 'profile/setup-failed',
          originalError: profileErr,
          isAuthAccountCreated: true
        }
      );
    }
  };

  const loginWithProviderResilient = async (provider: typeof googleProvider | typeof appleProvider, label: string) => {
    const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
    const isIos =
      /iPhone|iPad|iPod/i.test(ua) ||
      (typeof navigator !== 'undefined' && navigator.platform === 'MacIntel' && (navigator.maxTouchPoints || 0) > 1);

    let cred: any;
    try {
      // On iOS Safari, popups are frequently closed by WebKit ITP; redirect is far more reliable.
      if (isIos) {
        await signInWithRedirect(auth, provider);
        return;
      }
      cred = await signInWithPopup(auth, provider);
    } catch (firebaseErr: any) {
      const code = firebaseErr?.code || 'auth/unknown';
      const isMobile = /Android|Mobile|iPhone|iPad/i.test(ua);
      // Fallback to full-page redirect whenever popup is blocked or prematurely closed on mobile/WebKit
      if (
        code === 'auth/popup-blocked' ||
        code === 'auth/operation-not-supported-in-this-environment' ||
        (isMobile && (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request'))
      ) {
        await signInWithRedirect(auth, provider);
        return;
      }
      console.error(`[auth:firebase] ${label} login failed:`, code, firebaseErr);
      throw new AuthStageError('firebase', firebaseErr.message || `${label} login failed`, {
        code,
        originalError: firebaseErr,
        isAuthAccountCreated: false
      });
    }

    try {
      const userProfile = await syncUserProfile(cred.user);
      setCurrentUser(userProfile);
    } catch (profileErr) {
      console.warn(`[auth:profile] ${label} sign-in profile sync note:`, profileErr);
    }
    addXpNotification(50, `${label} арқылы сәтті кірдіңіз!`);
  };

  const loginWithGoogle = async () => loginWithProviderResilient(googleProvider, 'Google');
  const loginWithApple = async () => loginWithProviderResilient(appleProvider, 'Apple / iCloud');

  const resetPassword = async (email: string) => {
    const cleanEmail = normalizeEmail(email);
    try {
      await sendPasswordResetEmail(auth, cleanEmail);
    } catch (firebaseErr: any) {
      const code = firebaseErr?.code || 'auth/unknown';
      console.error('[auth:firebase] Password reset failed:', code, firebaseErr);
      throw new AuthStageError('firebase', firebaseErr.message || 'Password reset failed', {
        code,
        originalError: firebaseErr,
        isAuthAccountCreated: false
      });
    }
  };

  const logout = async () => {
    try {
      localStorage.removeItem('ubt_telegram_user');
    } catch {}
    if (firebaseUser) {
      try {
        await updateDoc(doc(db, 'users', firebaseUser.uid), {
          status: 'offline',
          lastSeen: new Date().toISOString()
        });
      } catch (e) {}
    }
    await signOut(auth);
    setCurrentUser(DEFAULT_USER);
  };

  const updateMyProfile = async (data: Partial<SquadMember>) => {
    if (!firebaseUser) return;
    try {
      await updateDoc(doc(db, 'users', firebaseUser.uid), data);
      setCurrentUser((prev) => ({ ...prev, ...data }));
      // Also update in current group members
      if (currentGroup?.id) {
        await setDoc(doc(db, 'groups', currentGroup.id, 'members', firebaseUser.uid), data, { merge: true });
      }
      addXpNotification(10, 'Профиль жаңартылды!');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${firebaseUser.uid}`);
    }
  };

  const updateMyStatus = async (status: FriendStatus, statusText?: string) => {
    if (!firebaseUser) return;
    const updates: Partial<SquadMember> = {
      status,
      statusText: statusText || (status === 'online' ? 'Онлайн' : status === 'studying' ? 'Оқып жатыр' : status === 'resting' ? 'Демалып жатыр' : 'Offline')
    };
    setCurrentUser((prev) => ({ ...prev, ...updates }));
    try {
      await updateDoc(doc(db, 'users', firebaseUser.uid), updates);
      if (currentGroup?.id) {
        await updateDoc(doc(db, 'groups', currentGroup.id, 'members', firebaseUser.uid), updates).catch(() => {});
      }
    } catch (e) {}
  };

  // Group Management
  const writeMembership = async (groupId: string, uid: string, role: 'owner' | 'member', inviteCode?: string) => {
    const profile = await getDoc(doc(db, 'users', uid));
    if (!profile.exists()) throw new Error('User profile not found');
    const ref = doc(db, 'groups', groupId, 'members', uid);
    const existing = await getDoc(ref);
    if (existing.exists()) return;
    await setDoc(ref, removeUndefined({ ...memberProfile({ ...profile.data(), id: uid } as SquadMember), role, joinedAt: new Date().toISOString(), inviteCode }));
  };

  const createGroup = async (name: string, inviteCode?: string, daysUntilUbt: number = 120): Promise<string> => {
    if (!firebaseUser) throw new Error('Алдымен жүйеге кіріңіз');

    const groupId = `group-${Date.now()}`;
    const code = inviteCode ? inviteCode.trim().toUpperCase() : `SQUAD-${Math.floor(1000 + Math.random() * 9000)}`;

    const newGroup: SquadGroup = {
      id: groupId,
      name: name.trim(),
      subtitle: 'Біздің жеке оқу ортамыз',
      inviteCode: code,
      ownerId: firebaseUser.uid,
      ownerName: currentUser.name,
      daysUntilUbt,
      targetXp: 100000,
      currentXp: (await getDoc(doc(db, 'users', firebaseUser.uid))).data()?.xp || 0,
      createdAt: new Date().toISOString()
    };

    try {
      await setDoc(doc(db, 'groups', groupId), newGroup);

      // Add creator as owner member
      await writeMembership(groupId, firebaseUser.uid, 'owner');

      setCurrentGroup(newGroup);
      localStorage.setItem('ubt_current_group_id', groupId);
      await updateDoc(doc(db, 'users', firebaseUser.uid), { currentGroupId: groupId }).catch(() => {});
      setMyGroups((prev) => [newGroup, ...prev.filter((g) => g.id !== groupId)]);
      addXpNotification(100, `«${newGroup.name}» сквады құрылды! Код: ${code}`);
      triggerCelebration();
      return code;
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `groups/${groupId}`);
    }
  };

  const joinGroupByCode = async (inviteCode: string): Promise<boolean> => {
    if (!firebaseUser) return false;
    const cleanCode = inviteCode.trim().toUpperCase();

    try {
      const response = await apiFetch('/api/groups/join', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ inviteCode: cleanCode }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Group join failed');

      if (!result.group) {
        // Check default group
        if (cleanCode === DEFAULT_GROUP.inviteCode) {
          setCurrentGroup(DEFAULT_GROUP);
          await writeMembership(DEFAULT_GROUP.id, firebaseUser.uid, 'member', cleanCode);
          addXpNotification(50, `«${DEFAULT_GROUP.name}» сквадына қосылдыңыз!`);
          return true;
        }
        return false;
      }

      const joinedGroup = result.group as SquadGroup;

      setCurrentGroup(joinedGroup);
      localStorage.setItem('ubt_current_group_id', joinedGroup.id);
      await updateDoc(doc(db, 'users', firebaseUser.uid), { currentGroupId: joinedGroup.id }).catch(() => {});
      setMyGroups((prev) => [joinedGroup, ...prev.filter((g) => g.id !== joinedGroup.id)]);
      addXpNotification(50, `«${joinedGroup.name}» сквадына сәтті қосылдыңыз!`);
      triggerCelebration();
      return true;
    } catch (err) {
      console.error('Error joining group:', err);
      return false;
    }
  };

  const leaveCurrentGroup = async () => {
    if (!firebaseUser || !currentGroup?.id) return;
    try {
      await deleteDoc(doc(db, 'groups', currentGroup.id, 'members', firebaseUser.uid));
      setCurrentGroup(DEFAULT_GROUP);
      addXpNotification(0, 'Топтан шықтыңыз');
    } catch (e) {}
  };

  const updateGroupSettings = async (
    settingsOrName: { name?: string; daysUntilUbt?: number; inviteCode?: string } | string,
    daysUntilUbt?: number
  ) => {
    if (!currentGroup?.id) return;
    const updates: Partial<SquadGroup> =
      typeof settingsOrName === 'string'
        ? { name: settingsOrName, daysUntilUbt: daysUntilUbt ?? currentGroup.daysUntilUbt }
        : settingsOrName;

    try {
      await updateDoc(doc(db, 'groups', currentGroup.id), updates);
      setCurrentGroup((prev) => ({ ...prev, ...updates }));
      addXpNotification(20, 'Сквад баптаулары сақталды!');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `groups/${currentGroup.id}`);
    }
  };

  const regenerateInviteCode = async (): Promise<string> => {
    const randomWord = ['SQUAD', 'ALASH', 'BARYS', 'TULPAR', 'ORDA', 'KOKTUMA'][Math.floor(Math.random() * 6)];
    const newCode = `${randomWord}-${Math.floor(1000 + Math.random() * 9000)}`;
    await updateGroupSettings({ inviteCode: newCode });
    return newCode;
  };

  const requestReward = async (params: Record<string, unknown>) => {
    const response = await apiFetch('/api/learning/reward', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...params, groupId: currentGroup?.id }) });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || 'XP could not be saved');
    setCurrentUser(prev => ({ ...prev, ...result.stats, streak: liveStreak(result.stats || prev) }));
    return result.xpAwarded as number;
  };

  const rewardNote = (err: unknown) => {
    const message = err instanceof Error ? err.message : '';
    addXpNotification(0, /limit/i.test(message) ? 'Бүгінгі XP лимиті толды — ертең жалғастыр!' : 'XP сақталмады. Интернетті тексер.');
  };
  const rewardSubjectLesson = (subjectId: string, blockId: string) => {
    if (!firebaseUser) return;
    requestReward({ kind: 'lesson', subjectId, blockId })
      .then(awarded => { if (awarded > 0) addXpNotification(awarded, `Сабақ өтілді! +${awarded} XP`); })
      .catch(rewardNote);
  };
  const rewardSubjectTest = (subjectId: string, testId: string, correct: number, total: number) => {
    if (!firebaseUser) return;
    requestReward({ kind: 'subjectTest', subjectId, testId, correct, total })
      .then(awarded => { if (awarded > 0) addXpNotification(awarded, `Тест аяқталды! +${awarded} XP`); })
      .catch(rewardNote);
  };

  // 9. Answer Question & XP System
  const answerQuestion = (
    questionId: string,
    optionId: string,
    timeSpentSeconds: number,
    currentQuestionObj?: Question,
    sourceOverride?: LearningEventSource
  ) => {
    const q = questions.find((item) => item.id === questionId) || currentQuestionObj;
    if (!q) return { isCorrect: false, xpGained: 0, explanation: '' };

    // Legacy questions carry `correctAnswerId`, canonical bank questions `correctAnswer`.
    const correctKey = q.correctAnswerId ?? q.correctAnswer;
    const isCorrect =
      typeof correctKey === 'string' && correctKey.trim().toUpperCase() === String(optionId).trim().toUpperCase();
    const xpGained = isCorrect ? q.xpReward || 20 : 5;

    // Record standardized LearningEvent (Requirements 1, 4, 5, 6, 7)
    const effectiveSubject = q.subjectId || 'general';
    const effectiveSource: LearningEventSource = sourceOverride || (
      effectiveSubject === 'history' ? 'history' :
      effectiveSubject === 'math' || effectiveSubject === 'math_literacy' ? 'math_literacy' :
      'quiz'
    );

    recordQuestionAttempt({
      questionId: q.id,
      subjectId: effectiveSubject,
      topicId: q.topic,
      difficulty: q.difficulty,
      source: effectiveSource,
      correct: isCorrect,
      selectedAnswer: optionId,
      correctAnswer: correctKey,
      responseTimeMs: timeSpentSeconds ? timeSpentSeconds * 1000 : undefined
    }).catch((err) => {
      console.debug('[LearningEventEngine] Answer event note:', err);
    });

    // Update local and database user stats
    const newXp = currentUser.xp + xpGained;
    const newWeeklyXp = currentUser.weeklyXp + xpGained;
    const newQuestionsToday = currentUser.questionsToday + 1;
    const newTotal = currentUser.totalQuestions + 1;
    const newCorrect = currentUser.correctQuestions + (isCorrect ? 1 : 0);
    const newAccuracy = Math.round((newCorrect / newTotal) * 100);

    const userUpdates: Partial<SquadMember> = {
      xp: newXp,
      weeklyXp: newWeeklyXp,
      questionsToday: newQuestionsToday,
      totalQuestions: newTotal,
      correctQuestions: newCorrect,
      accuracy: newAccuracy
    };

    if (!firebaseUser) setCurrentUser((prev) => ({ ...prev, ...userUpdates }));

    if (firebaseUser) {
      requestReward({ kind: 'question', questionId, optionId }).then(awarded => { if (awarded > 0) addXpNotification(awarded, `Жауап сақталды! +${awarded} XP`); }).catch(err => addXpNotification(0, `XP сақталмады: ${err.message}`));

      // Handle mistake tracking
      const mistakeDocRef = doc(db, 'users', firebaseUser.uid, 'mistakes', questionId);
      if (!isCorrect) {
        const mistakeData: MistakeRecord = {
          id: questionId,
          userId: firebaseUser.uid,
          questionId,
          subjectId: q.subjectId,
          topic: q.topic,
          questionText: q.question ?? q.questionText,
          userAnswerId: optionId,
          correctAnswerId: correctKey,
          explanation: q.explanation,
          timestamp: new Date().toISOString(),
          resolved: false,
          mistakeCount: 1
        };
        setDoc(mistakeDocRef, mistakeData, { merge: true }).catch(() => {});
      } else {
        // If solved a mistake, mark resolved
        updateDoc(mistakeDocRef, { resolved: true }).catch(() => {});
      }
    }

    if (!firebaseUser && isCorrect) {
      addXpNotification(xpGained, `Дұрыс жауап! +${xpGained} XP 🎯`);
    } else if (!firebaseUser) {
      addXpNotification(5, `Қате, бірақ талпыныс үшін +5 XP! Қателер банкіне қосылды 📕`);
    }

    return {
      isCorrect,
      xpGained,
      explanation: q.explanation
    };
  };

  const addQuestion = async (newQ: Omit<Question, 'id' | 'comments'>) => {
    const qId = `qb-${Date.now()}`;
    const fullQ: Question = {
      ...newQ,
      id: qId,
      createdBy: firebaseUser?.uid || currentUser.id,
      creatorName: currentUser.name,
      createdAt: new Date().toISOString(),
      comments: []
    };

    try {
      // 1. Normalize and write ONLY to canonical questionBank collection (Requirement 10)
      const canonical = normalizeLegacyQuestion(fullQ);
      await saveCanonicalQuestion({
        ...canonical,
        authorId: firebaseUser?.uid || currentUser.id,
        creatorName: currentUser.name
      });

      setQuestions((prev) => [fullQ, ...prev]);
      addXpNotification(30, 'Жаңа сұрақ канондық қорға қосылды! +30 XP 🌟');
      triggerCelebration();
    } catch (err) {
      console.error('Error adding question to canonical bank:', err);
    }
  };

  const deleteQuestion = async (questionId: string) => {
    try {
      await deleteCanonicalQuestion(questionId);
      setQuestions((prev) => prev.filter((q) => q.id !== questionId));
      addXpNotification(0, 'Сұрақ өшірілді');
    } catch (err) {
      console.error('Error deleting question:', err);
    }
  };

  const addQuestionComment = async (questionId: string, text: string) => {
    const q = questions.find((item) => item.id === questionId);
    if (!q) return;

    const newComment = {
      id: Date.now().toString(),
      authorName: currentUser.name,
      authorAvatar: currentUser.avatar,
      text: text.trim(),
      timestamp: 'Жаңа ғана'
    };

    const updatedComments = [...(q.comments || []), newComment];
    setQuestions((prev) =>
      prev.map((item) => (item.id === questionId ? { ...item, comments: updatedComments } : item))
    );

    try {
      await updateDoc(doc(db, 'questions', questionId), {
        comments: updatedComments
      });
      addXpNotification(10, 'Пікіріңіз қосылды! +10 XP');
    } catch (e) {}
  };

  const resolveMistake = async (mistakeId: string) => {
    if (!firebaseUser) return;
    try {
      const targetMistake = mistakes.find((m) => m.id === mistakeId);
      if (targetMistake) {
        recordMistakeReview({
          questionId: targetMistake.questionId,
          subjectId: targetMistake.subjectId || 'general',
          topicId: targetMistake.topic,
          correct: true
        }).catch((err) => {
          console.debug('[LearningEventEngine] Mistake review note:', err);
        });
      }

      await updateDoc(doc(db, 'users', firebaseUser.uid, 'mistakes', mistakeId), {
        resolved: true
      });
      setMistakes((prev) => prev.map((m) => (m.id === mistakeId ? { ...m, resolved: true } : m)));
      addXpNotification(25, 'Қате сәтті түзетілді! +25 XP 🧠');
      triggerCelebration();
    } catch (e) {}
  };

  const deleteMistake = async (mistakeId: string) => {
    if (!firebaseUser) return;
    try {
      await deleteDoc(doc(db, 'users', firebaseUser.uid, 'mistakes', mistakeId));
      setMistakes((prev) => prev.filter((m) => m.id !== mistakeId));
    } catch (e) {}
  };

  // Material Actions
  const addMaterial = async (mat: Omit<Material, 'id' | 'createdAt' | 'createdBy' | 'creatorName'>) => {
    const uid=auth.currentUser?.uid;
    if(!uid||uid!==firebaseUser?.uid)throw new Error('Authentication required');
    const matId = `mat-${Date.now()}`;
    const newMat: Material = {
      ...mat,
      id: matId,
      createdBy: uid,
      creatorName: currentUser.name,
      groupId: currentGroup?.id,
      createdAt: new Date().toISOString()
    };

    try {
      await setDoc(doc(db, 'materials', matId), removeUndefined(newMat));
      if(auth.currentUser?.uid!==uid)throw new Error('Materials account changed');
      setMaterials((prev) => [newMat, ...prev.filter(m=>m.id!==newMat.id)]);
      addXpNotification(50, 'Жаңа оқу материалы сәтті жүктелді! +50 XP 📚');
      triggerCelebration();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `materials/${matId}`);
    }
  };

  const deleteMaterial = async (materialId: string) => {
    try {
      await deleteDoc(doc(db, 'materials', materialId));
      setMaterials((prev) => prev.filter((m) => m.id !== materialId));
      addXpNotification(0, 'Материал өшірілді');
    } catch (e) {}
  };

  // Feynman Actions
  const saveFeynmanSession = async (sessionData: Omit<FeynmanSession, 'id' | 'createdAt' | 'userId' | 'userName'>) => {
    const sessId = `feynman-${Date.now()}`;
    const newSession: FeynmanSession = {
      ...sessionData,
      id: sessId,
      userId: firebaseUser?.uid || 'anonymous',
      userName: currentUser.name,
      groupId: currentGroup?.id,
      createdAt: new Date().toISOString()
    };

    try {
      await setDoc(doc(db, 'feynmanSessions', sessId), removeUndefined(newSession));
      setFeynmanSessions((prev) => [newSession, ...prev]);
      const xpReward = 35;
      const awarded = await requestReward({ kind: 'feynman', sessionId: sessId });
      addXpNotification(awarded, `Фейнман әдісімен талдау сақталды! +${awarded} XP 🧠`);
      triggerCelebration();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `feynmanSessions/${sessId}`);
    }
  };

  // Study Session Actions (Pomodoro)
  const logStudySession = async (durationMinutes: number, mode: '25/5' | '50/10' | 'custom') => {
    const sessId = `study-${Date.now()}`;
    let xpReward = durationMinutes >= 25 ? 50 : 20;

    const log: StudySessionLog = {
      id: sessId,
      memberId: firebaseUser?.uid || currentUser.id,
      durationMinutes,
      mode,
      timestamp: new Date().toISOString(),
      xpEarned: xpReward
    };

    setStudyLogs((prev) => [log, ...prev]);

    const newTotalMinutes = (currentUser.studyMinutes || 0) + durationMinutes;
    const newXp = currentUser.xp + xpReward;
    if (!firebaseUser) setCurrentUser((prev) => ({ ...prev, studyMinutes: newTotalMinutes, xp: newXp }));

    if (firebaseUser) {
      try {
        await setDoc(doc(db, 'studySessions', sessId), removeUndefined({
          ...log,
          userId: firebaseUser.uid,
          groupId: currentGroup?.id,
          createdAt: new Date().toISOString()
        }));
        xpReward = await requestReward({ kind: 'study', sessionId: sessId });
      } catch (e) { addXpNotification(0, `XP сақталмады: ${String(e)}`); return; }
    }

    addXpNotification(xpReward, `Оқу сессиясы аяқталды (${durationMinutes} мин)! +${xpReward} XP ⏱️`);
    triggerCelebration();
  };

  const recordStudySession = async (durationMinutes: number) => {
    await logStudySession(durationMinutes, 'custom');
  };

  // Chat Actions
  const sendChatMessage = async (text: string, replyToId?: string, replyToText?: string) => {
    if (!currentGroup?.id || !firebaseUser?.uid || !text.trim()) return;
    // Firestore rejects `undefined` fields, and every message without a reply had
    // `replyToId: undefined`, so sending always failed. sendChat writes only set fields.
    const msgId = newMessageId();
    try {
      await sendChat(
        { kind: 'group', id: currentGroup.id },
        { uid: firebaseUser.uid, name: currentUser.name || 'Студент', avatar: currentUser.avatar },
        text,
        replyToId ? { id: replyToId, text: replyToText || '' } : undefined,
        msgId,
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `groups/${currentGroup.id}/messages/${msgId}`);
    }
  };

  const deleteChatMessage = async (messageId: string) => {
    if (!currentGroup?.id) return;
    try {
      await deleteDoc(doc(db, 'groups', currentGroup.id, 'messages', messageId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `groups/${currentGroup.id}/messages/${messageId}`);
    }
  };

  const sendQuestionToFriend = async (questionId: string, toFriendId: string, note: string) => {
    const newChallenge: FriendChallenge = {
      id: `ch-${Date.now()}`,
      fromMemberId: firebaseUser?.uid || currentUser.id,
      fromMemberName: currentUser.name,
      fromMemberAvatar: currentUser.avatar,
      toMemberId: toFriendId,
      questionId,
      note: note.trim() || 'Мына сұрақты шешіп көрші!',
      status: 'pending'
    };
    setChallenges((prev) => [newChallenge, ...prev]);
    addXpNotification(15, 'Досыңызға тапсырма жіберілді! +15 XP 🚀');
  };

  const resolveChallenge = async (challengeId: string) => {
    setChallenges((prev) =>
      prev.map((c) => (c.id === challengeId ? { ...c, status: 'solved', solvedAt: 'Жаңа ғана' } : c))
    );
    addXpNotification(30, 'Досыңыздың сынағы орындалды! +30 XP 🎯');
    triggerCelebration();
  };

  const completeDailyMission = async () => {
    if (!firebaseUser || !dailyMission.completed || study.studyError || study.studyLoading) return;
    let awarded = 0;
    if (firebaseUser) {
      try { awarded = await requestReward({ kind: 'daily' }); }
      catch (err) { addXpNotification(0, err instanceof Error ? err.message : 'XP сақталмады'); return; }
    }
    if (awarded > 0) addXpNotification(awarded, `Күнделікті миссия толық аяқталды! +${awarded} XP 🏆`);
    triggerCelebration();

  };

  // Friends are all group members except the current user
  const friends = allMembers.filter((m) => m.id !== (firebaseUser?.uid || currentUser.id));

  return (
    <AppContext.Provider
      value={{
        ...study,
        recordPersonalStudySession: async (subjectId,minutes) => {
          const uid=auth.currentUser?.uid;
          if(!uid||uid!==firebaseUser?.uid)throw new Error('Study account changed');
          const result=await recordSubjectStudySession(subjectId,minutes);
          if(uid&&auth.currentUser?.uid===uid&&result.stats){
            setCurrentUser(previous=>previous.id===uid?{...previous,...result.stats}:previous);
            if(typeof result.xpAwarded === 'number' && result.xpAwarded > 0)addXpNotification(result.xpAwarded,'Оқу уақыты сақталды');
          }
          return result;
        },
        saveStudyProfile: async profile => {
          const saved = await study.saveStudyProfile(profile);
          setCurrentUser(previous => previous.id === saved.userId ? {...previous, selectedSubjects: selectedStudySubjects(saved).map(id => studySubject(id)!.name.kk)} : previous);
          return saved;
        },
        firebaseUser,
        authLoading,
        currentUser,
        isAuthenticated: !!firebaseUser && !profileSetupError && currentUser.id === firebaseUser.uid && currentUser.id !== 'u1',
        profileSetupError,
        isProfileSetupFailed: !!profileSetupError,
        currentGroup,
        group: currentGroup,
        myGroups,
        friends,
        allMembers,
        questions,
        materials: auth.currentUser?.uid===firebaseUser?.uid&&materialsScope===`${firebaseUser?.uid || ''}:${currentGroup?.id || ''}`?materials:[],
        materialsError: auth.currentUser?.uid===firebaseUser?.uid&&materialsScope===`${firebaseUser?.uid || ''}:${currentGroup?.id || ''}`?materialsError:null,
        reloadMaterials: ()=>setMaterialsRevision(n=>n+1),
        mistakes,
        achievements,
        dailyMission,
        chatMessages,
        challenges,
        studyLogs,
        feynmanSessions,
        activeTab,
        setActiveTab,
        selectedSubject,
        setSelectedSubject,
        xpNotifications,
        loginWithEmail,
        registerWithEmail,
        loginWithGoogle,
        loginWithApple,
        resetPassword,
        logout,
        retryProfileSetup,
        updateMyProfile,
        updateMyStatus,
        createGroup,
        joinGroupByCode,
        leaveCurrentGroup,
        updateGroupSettings,
        regenerateInviteCode,
        answerQuestion,
        addQuestion,
        deleteQuestion,
        addQuestionComment,
        resolveMistake,
        deleteMistake,
        addMaterial,
        deleteMaterial,
        saveFeynmanSession,
        logStudySession,
        recordStudySession,
        sendChatMessage,
        deleteChatMessage,
        sendQuestionToFriend,
        resolveChallenge,
        triggerCelebration,
        addXpNotification,
        completeDailyMission,
        rewardSubjectLesson,
        rewardSubjectTest
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = (): AppContextType => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within an AppProvider');
  return context;
};
