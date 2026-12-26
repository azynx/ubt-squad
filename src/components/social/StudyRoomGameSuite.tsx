import React, { useState, useEffect, useRef } from 'react';
import { AvatarFace } from '../common/AvatarFace';
import {
  Flame,
  Zap,
  GraduationCap,
  Trophy,
  Swords,
  BookOpen,
  Users,
  CheckCircle2,
  XCircle,
  Clock,
  ArrowRight,
  RotateCw,
  Sparkles,
  Play,
  RotateCcw,
  Share2,
  AlertCircle,
  HelpCircle,
  Loader2,
  Eye,
  Check,
  Star,
  ThumbsUp,
  MessageCircle,
  Mic,
  Award,
  Lock,
  CreditCard,
  ExternalLink,
  ShieldAlert,
  Skull
} from 'lucide-react';
import { doc, updateDoc, collection, addDoc } from 'firebase/firestore';
import confetti from 'canvas-confetti';
import { db } from '../../lib/firebase';
import { useApp } from '../../context/AppContext';
import { Question, StudyRoom, StudyRoomQuizState, EducationalGameMode } from '../../types';
import { safePlaySound } from '../../utils/mediaUtils';
import { getAvailableParagraphs, getCourseQuestions, ParagraphOption } from '../../utils/courseQuestionExtractor';
import { AliCuratorReaction, getRandomAliMessage, AliReactionType } from './AliCuratorReaction';
import { checkAliCourseAccess } from '../../utils/courseAccess';
import { HotSeatGame, TeacherGame, SurvivalGame, WhoKnowsGame, BattleGame, SquadPodium, initialGameState, SquadPlayer } from './squadGames/SquadGames';
import { correctId, sameId } from '../../design/quiz/QuizKit';

interface StudyRoomGameSuiteProps {
  room: StudyRoom;
  activeMode?: EducationalGameMode | string;
  onlineParticipants: any[];
  onSwitchMode?: (mode: string) => void;
  onReturnToCourse?: (grade?: number, paragraph?: string) => void;
}

export const StudyRoomGameSuite: React.FC<StudyRoomGameSuiteProps> = ({
  room,
  activeMode,
  onlineParticipants,
  onSwitchMode,
  onReturnToCourse
}) => {
  const {
    currentUser,
    questions: bankQuestions,
    addXpNotification,
    triggerCelebration,
    answerQuestion,
    setActiveTab
  } = useApp();

  const isHost = room.creatorUid === currentUser.id || room.hostId === currentUser.id;
  const canControl = isHost || onlineParticipants.length <= 1 || !onlineParticipants.some(p => (p.uid === room.hostId || p.uid === room.creatorUid) && p.isOnline);
  const activeQuiz = room.activeQuiz;

  // Setup State
  const initialMode: EducationalGameMode = (activeMode as EducationalGameMode) || activeQuiz?.gameMode || 'hotseat';
  const [selectedMode, setSelectedMode] = useState<EducationalGameMode>(initialMode);
  const [questionSource, setQuestionSource] = useState<'ali_courses' | 'bank' | 'ai'>('bank');
  const [hasCourseAccess, setHasCourseAccess] = useState<boolean>(false);
  const [isCheckingAccess, setIsCheckingAccess] = useState<boolean>(true);
  const [showCoursePaywall, setShowCoursePaywall] = useState<boolean>(false);
  const [selectedGrade, setSelectedGrade] = useState<number>(10);
  const [selectedParagraph, setSelectedParagraph] = useState<string>('§1–2');
  const [questionCount, setQuestionCount] = useState<number>(20);
  const [isSettingUp, setIsSettingUp] = useState<boolean>(false);

  // Check course purchase access
  useEffect(() => {
    let isMounted = true;
    checkAliCourseAccess(currentUser).then((res) => {
      if (!isMounted) return;
      setHasCourseAccess(res.hasAccess);
      setIsCheckingAccess(false);
      // If user has access, default to ali_courses; otherwise default to bank
      if (res.hasAccess) {
        setQuestionSource('ali_courses');
      } else {
        setQuestionSource('bank');
      }
    });
    return () => {
      isMounted = false;
    };
  }, [currentUser?.id, currentUser?.email]);

  const [saveError, setSaveError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const submissionPending = useRef(false);

  // In-Game State (Local Player)
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [hasSubmitted, setHasSubmitted] = useState<boolean>(false);
  const [localMistakes, setLocalMistakes] = useState<Array<{ q: Question; selectedOptId: string }>>([]);
  const [savedMistakesCount, setSavedMistakesCount] = useState<number>(0);
  const [hasSavedProgress, setHasSavedProgress] = useState<boolean>(false);

  // Buzzer Timer for Who Knows
  const [buzzerSecondsLeft, setBuzzerSecondsLeft] = useState<number>(10);

  // Teacher Mode local state
  const [teacherTimerSec, setTeacherTimerSec] = useState<number>(60);
  const [isTeacherTimerRunning, setIsTeacherTimerRunning] = useState<boolean>(false);
  const [teacherRated, setTeacherRated] = useState<boolean>(false);

  // Ali Curator Local Reaction State
  const [curatorReaction, setCuratorReaction] = useState<{
    type: AliReactionType;
    message: string;
    subtext?: string;
  }>({
    type: 'starting',
    message: 'Окей, бүгін кім мықты екенін көреміз 😎'
  });

  const availableParagraphs: ParagraphOption[] = getAvailableParagraphs(selectedGrade);
  const currentQIndex = activeQuiz?.currentQuestionIndex || 0;
  const currentQuestion: Question | undefined = activeQuiz?.questions?.[currentQIndex];

  // Sync selectedMode when external activeMode prop changes
  useEffect(() => {
    if (activeMode && ['hotseat', 'whoknows', 'teacher', 'quiz', 'battle'].includes(activeMode)) {
      setSelectedMode(activeMode as EducationalGameMode);
    }
  }, [activeMode]);

  // Sync answer state from activeQuiz
  useEffect(() => {
    if (activeQuiz && activeQuiz.answers?.[currentUser.id]?.[currentQIndex]) {
      const record = activeQuiz.answers[currentUser.id][currentQIndex];
      setSelectedOptionId(record.optionId);
      setHasSubmitted(true);
    } else {
      setSelectedOptionId(null);
      setHasSubmitted(false);
      setTeacherRated(false);
      setTeacherTimerSec(60);
      setIsTeacherTimerRunning(false);
    }
  }, [activeQuiz?.currentQuestionIndex, activeQuiz?.answers, currentUser.id, currentQIndex]);

  // Handle Curator Reaction updates from activeQuiz or game events
  useEffect(() => {
    if (activeQuiz?.curatorReaction) {
      setCuratorReaction({
        type: activeQuiz.curatorReaction.type as AliReactionType,
        message: activeQuiz.curatorReaction.message
      });
    }
  }, [activeQuiz?.curatorReaction?.timestamp]);

  // Teacher mode timer effect
  useEffect(() => {
    if (!isTeacherTimerRunning || teacherTimerSec <= 0) return;
    const t = setInterval(() => {
      setTeacherTimerSec((prev) => {
        if (prev <= 1) {
          setIsTeacherTimerRunning(false);
          safePlaySound('playChime');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [isTeacherTimerRunning, teacherTimerSec]);

  // Check active player / teacher
  const isCurrentActivePlayer = activeQuiz?.currentActivePlayerId === currentUser.id;
  const activePlayerObj = onlineParticipants.find((p) => p.uid === activeQuiz?.currentActivePlayerId) || {
    uid: currentUser.id,
    name: currentUser.name,
    avatar: currentUser.avatar
  };

  const currentTeacherId = activeQuiz?.teacherPlayerId || activeQuiz?.currentActivePlayerId || (onlineParticipants[0]?.uid || currentUser.id);
  const isCurrentTeacher = currentUser.id === currentTeacherId;
  const teacherObj = onlineParticipants.find((p) => p.uid === currentTeacherId) || {
    uid: currentTeacherId,
    name: activeQuiz?.teacherPlayerName || 'Мұғалім',
    avatar: '👨‍🏫'
  };

  // Launch Game Lobby or Direct Start
  const handleCreateGameLobby = async (directStart: boolean = false) => {
    if (questionSource === 'ali_courses' && !hasCourseAccess) {
      safePlaySound('playWrong');
      setShowCoursePaywall(true);
      return;
    }

    setIsSettingUp(true);

    try {
      let chosenQuestions: Question[] = [];

      if (questionSource === 'ali_courses') {
        chosenQuestions = getCourseQuestions(selectedGrade, selectedParagraph, questionCount);
      } else {
        chosenQuestions = bankQuestions.slice(0, questionCount);
      }

      if (chosenQuestions.length === 0) {
        chosenQuestions = bankQuestions.slice(0, questionCount);
      }

      // Pick first active player randomly from connected participants
      const eligiblePlayers = onlineParticipants.length > 0 ? onlineParticipants : [{ uid: currentUser.id, name: currentUser.name }];
      const randomFirstPlayer = eligiblePlayers[Math.floor(Math.random() * eligiblePlayers.length)];

      const initialScores: Record<string, number> = {};
      eligiblePlayers.forEach((p) => {
        initialScores[p.uid] = 0;
      });

      const modeTitles: Partial<Record<EducationalGameMode, string>> = {
        hotseat: '🔥 Ыстық орындық',
        whoknows: '⚡ Кім бірінші?',
        teacher: '👨‍🏫 Мен мұғаліммін',
        quiz: '💀 Ең ақылды аман қалады',
        battle: '⚔️ Battle'
      };

      const title = `${modeTitles[selectedMode]}: Қазақстан тарихы (${selectedParagraph || 'Барлық тақырыптар'})`;

      const newQuizState: StudyRoomQuizState = {
        id: `game_${Date.now()}`,
        title,
        gameMode: selectedMode,
        courseSource: questionSource,
        grade: selectedGrade,
        paragraph: selectedParagraph,
        questions: chosenQuestions,
        currentQuestionIndex: 0,
        status: directStart ? 'in_progress' : 'lobby',
        currentActivePlayerId: randomFirstPlayer.uid,
        teacherPlayerId: randomFirstPlayer.uid,
        teacherPlayerName: randomFirstPlayer.name,
        scores: initialScores,
        answers: {},
        startedAt: new Date().toISOString(),
        creatorUid: currentUser.id,
        isMultiplayer: true,
        // Per-mode state for the SQUAD LIVE games (hot seat table, chalkboard, survival lives).
        ...initialGameState(selectedMode, eligiblePlayers.map((p) => ({ uid: p.uid, name: p.name || 'Оқушы', avatar: p.avatar })), { uid: currentUser.id, name: currentUser.name || 'Мұғалім', avatar: currentUser.avatar }),
        curatorReaction: {
          type: 'starting',
          message: getRandomAliMessage('starting'),
          timestamp: Date.now()
        }
      };

      await updateDoc(doc(db, 'studyRooms', room.id), {
        activeQuiz: newQuizState,
        activeMode: selectedMode
      });

      safePlaySound('playSuccess');
      if (directStart) {
        confetti({ particleCount: 40, spread: 60, origin: { y: 0.6 } });
        addXpNotification(25, `${modeTitles[selectedMode]} басталды! 🎮`);
      } else {
        addXpNotification(20, 'Ойын лоббиі құрылды! 🎮');
      }
    } catch (e) {
      console.error('Create lobby error:', e);
    } finally {
      setIsSettingUp(false);
    }
  };

  // Start Game from Lobby
  const handleStartGame = async () => {
    if (!activeQuiz) return;
    try {
      await updateDoc(doc(db, 'studyRooms', room.id), {
        'activeQuiz.status': 'in_progress',
        'activeQuiz.curatorReaction': {
          type: 'starting',
          message: 'Окей, бүгін кім мықты екенін көреміз 😎',
          timestamp: Date.now()
        }
      });
      safePlaySound(activeQuiz.gameMode === 'battle' ? 'playBattleStart' : 'playCountdownGo');
      confetti({ particleCount: 40, spread: 60, origin: { y: 0.6 } });
    } catch (e) {
      console.error('Start game error:', e);
    }
  };

  // Submit Answer
  const handleSubmitAnswer = async (optionId: string) => {
    if (!activeQuiz || !currentQuestion || hasSubmitted || submissionPending.current) return;

    // Hot Seat Rule: ONLY active player can answer!
    if (activeQuiz.gameMode === 'hotseat' && !isCurrentActivePlayer) {
      return;
    }

    // Who Knows Rule: Only buzzer winner can answer
    if (activeQuiz.gameMode === 'whoknows' && activeQuiz.buzzerWinnerId && activeQuiz.buzzerWinnerId !== currentUser.id) {
      return;
    }

    submissionPending.current = true; setSubmitting(true); setSaveError('');
    setSelectedOptionId(optionId);

    const isCorrect = optionId === currentQuestion.correctAnswerId;
    if (isCorrect) {
      safePlaySound('playSuccess');
      confetti({ particleCount: 25, spread: 50, origin: { y: 0.7 } });
      // If teacher mode and not teacher, reward teacher as well!
      if (activeQuiz.gameMode === 'teacher' && !isCurrentTeacher) {
        addXpNotification(15, 'Дұрыс жауап! (+15 XP)');
      }
    } else {
      safePlaySound('playWrong');
      setLocalMistakes((prev) => [...prev, { q: currentQuestion, selectedOptId: optionId }]);
    }

    try {
      answerQuestion(currentQuestion.id, optionId, 5);
    } catch {}

    const currentScore = activeQuiz.scores?.[currentUser.id] || 0;
    const newScore = isCorrect ? currentScore + 1 : currentScore;

    const reactionType: AliReactionType = isCorrect
      ? (currentQuestion.difficulty === 'hard' || currentQuestion.difficulty === 'boss' ? 'difficult' : 'correct')
      : 'wrong';

    const reactionMsg = isCorrect
      ? (currentQuestion.difficulty === 'hard' ? 'Жарайды... енді boss level 🧠' : 'Жарайсың 🔥')
      : 'Асықпа 😂 Тағы бір қарап көрейік.';

    try {
      await updateDoc(doc(db, 'studyRooms', room.id), {
        [`activeQuiz.scores.${currentUser.id}`]: newScore,
        [`activeQuiz.answers.${currentUser.id}.${currentQIndex}`]: {
          optionId,
          isCorrect,
          timestamp: new Date().toISOString()
        },
        'activeQuiz.curatorReaction': {
          type: reactionType,
          message: reactionMsg,
          timestamp: Date.now()
        }
      });
    } catch (e) {
      console.error('Submit answer error:', e);
      setSelectedOptionId(null); setHasSubmitted(false);
      setSaveError('Жауап сақталмады. Байланысты тексеріп, қайта жауап беріңіз.');
    } finally { submissionPending.current = false; setSubmitting(false); }
  };

  // Next Question or Next Player
  const handleNextStep = async () => {
    if (!activeQuiz) return;

    const nextIndex = currentQIndex + 1;
    const totalQ = activeQuiz.questions.length;

    if (nextIndex >= totalQ) {
      // Game Complete!
      await updateDoc(doc(db, 'studyRooms', room.id), {
        'activeQuiz.status': 'finished',
        'activeQuiz.curatorReaction': {
          type: 'victory',
          message: 'Мәәә, мынаны жақсы ойнадыңдар 🔥',
          timestamp: Date.now()
        }
      });
      safePlaySound('playLevelUpFanfare');
      triggerCelebration();
      addXpNotification(60, 'Ойын сәтті аяқталды! +60 XP 🏆');
    } else {
      // Rotate active player for Hot Seat and Teacher mode
      let nextPlayerId = activeQuiz.currentActivePlayerId;
      let nextTeacherId = activeQuiz.teacherPlayerId;

      if ((activeQuiz.gameMode === 'hotseat' || activeQuiz.gameMode === 'teacher') && onlineParticipants.length > 1) {
        const currentPIndex = onlineParticipants.findIndex((p) => p.uid === activeQuiz.currentActivePlayerId);
        const nextP = onlineParticipants[(currentPIndex + 1) % onlineParticipants.length];
        if (nextP) {
          nextPlayerId = nextP.uid;
          nextTeacherId = nextP.uid;
        }
      }

      await updateDoc(doc(db, 'studyRooms', room.id), {
        'activeQuiz.currentQuestionIndex': nextIndex,
        'activeQuiz.currentActivePlayerId': nextPlayerId,
        'activeQuiz.teacherPlayerId': nextTeacherId,
        'activeQuiz.buzzerWinnerId': null,
        'activeQuiz.buzzerWinnerName': null
      });
      safePlaySound('playChime');
    }
  };

  // Rotate Teacher manually
  const handleRotateTeacher = async () => {
    if (!activeQuiz || onlineParticipants.length === 0) return;
    const currentIdx = onlineParticipants.findIndex((p) => p.uid === currentTeacherId);
    const nextP = onlineParticipants[(currentIdx + 1) % onlineParticipants.length] || onlineParticipants[0];
    await updateDoc(doc(db, 'studyRooms', room.id), {
      'activeQuiz.teacherPlayerId': nextP.uid,
      'activeQuiz.teacherPlayerName': nextP.name
    });
    safePlaySound('playChime');
    addXpNotification(10, `Жаңа мұғалім: ${nextP.name} 👨‍🏫`);
  };

  // Rate Teacher (by students)
  const handleRateTeacher = async (type: 'good' | 'example' | 'great') => {
    if (teacherRated) return;
    setTeacherRated(true);
    safePlaySound('playSuccess');
    confetti({ particleCount: 30, spread: 60, origin: { y: 0.6 } });

    const xpAmount = type === 'great' ? 10 : 5;
    addXpNotification(xpAmount, 'Мұғалімге баға берілді! ⭐️');

    try {
      await addDoc(collection(db, 'studyRooms', room.id, 'messages'), {
        senderId: currentUser.id,
        senderName: currentUser.name,
        senderAvatar: currentUser.avatar,
        text: type === 'great' ? '👏 Жарайсың! Өте мықты түсіндірдің!' : type === 'example' ? '💡 Керемет өмірлік мысал келтірдің!' : '⭐️ Түсінікті әрі пайдалы болды!',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        type: 'reaction'
      });
    } catch {}
  };

  // Buzzer Click (for Who Knows mode)
  const handleHitBuzzer = async () => {
    if (!activeQuiz || activeQuiz.buzzerWinnerId) return;
    try {
      safePlaySound('playChime');
      await updateDoc(doc(db, 'studyRooms', room.id), {
        'activeQuiz.buzzerWinnerId': currentUser.id,
        'activeQuiz.buzzerWinnerName': currentUser.name
      });
      confetti({ particleCount: 30, spread: 60, origin: { y: 0.6 } });
    } catch (e) {}
  };

  // Reset Buzzer
  const handleResetBuzzer = async () => {
    if (!activeQuiz) return;
    await updateDoc(doc(db, 'studyRooms', room.id), {
      'activeQuiz.buzzerWinnerId': null,
      'activeQuiz.buzzerWinnerName': null
    });
    safePlaySound('playChime');
  };

  // Save Progress & Mistakes
  const handleSaveProgress = () => {
    if (hasSavedProgress) return;
    safePlaySound('playSuccess');
    addXpNotification(75, 'Прогресс пен нәтижелер сақталды! +75 XP 💾');
    setHasSavedProgress(true);
    triggerCelebration();
  };

  // Save Mistakes to Bank
  const handleSaveMistakesToBank = () => {
    safePlaySound('playSuccess');
    setSavedMistakesCount(localMistakes.length);
    addXpNotification(25, `${localMistakes.length} қате «Қателер банкіне» сақталды! 📚`);
  };

  // Reset / Return to Course
  const handleResetOrReturn = async () => {
    if (onReturnToCourse) {
      onReturnToCourse(activeQuiz?.grade || selectedGrade, activeQuiz?.paragraph || selectedParagraph);
    } else {
      setActiveTab('courses');
    }
  };

  const squadPlayers: SquadPlayer[] = onlineParticipants.map((p) => ({ uid: p.uid, name: p.name || 'Оқушы', avatar: p.avatar }));
  if (!squadPlayers.some((p) => p.uid === currentUser.id)) squadPlayers.unshift({ uid: currentUser.id, name: currentUser.name || 'Оқушы', avatar: currentUser.avatar });

  // Answers inside the SQUAD LIVE games feed progress and the end-of-game mistake list.
  const recordAnswer = (q: Question, optionId: string) => {
    try { answerQuestion(q.id, optionId, 5, q); } catch {}
    if (!sameId(optionId, correctId(q as any))) setLocalMistakes((prev) => [...prev, { q, selectedOptId: optionId }]);
  };

  // Sorted Leaderboard
  const sortedScores = Object.entries(activeQuiz?.scores || {})
    .map(([uid, score]) => {
      const p = onlineParticipants.find((item) => item.uid === uid) || {
        name: uid === currentUser.id ? currentUser.name : 'Оқушы',
        avatar: uid === currentUser.id ? currentUser.avatar : '👤'
      };
      return { uid, name: p.name, avatar: p.avatar, score };
    })
    .sort((a, b) => b.score - a.score);

  // ========================================================
  // 1. SETUP VIEW (Create Game Lobby)
  // ========================================================
  if (!activeQuiz || activeQuiz.status === 'idle') {
    return (
      <div className="sr-game sr-game-setup p-4 sm:p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-6">
        {/* Ali Curator Greeting */}
        <AliCuratorReaction
          reactionType="starting"
          customMessage="Окей, бүгін кім мықты екенін көреміз 😎 Сайыс режимін таңдаңыз!"
          subtext="Қазақстан тарихы курстары бойынша достарыңмен жарыс (Барлық сұрақтар тегін ашық!)"
        />

        {/* Course Access Status Banner */}
        {hasCourseAccess ? (
          <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 text-emerald-300">
              <span className="text-base">🎓</span>
              <span className="font-bold">
                Алидың авторлық курсы сізде белсенді! 6 және 10-сыныптың барлық параграф сұрақтары ашық.
              </span>
            </div>
            <span className="text-[10px] font-black uppercase tracking-wider bg-emerald-500/20 text-emerald-400 px-2 py-1 rounded-lg">
              ҚОЛЖЕТІМДІ ✓
            </span>
          </div>
        ) : (
          <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 text-amber-200">
              <Lock className="w-4 h-4 text-amber-400 shrink-0" />
              <span>
                <strong>Назар аударыңыз:</strong> Али курсының сұрақтары ТЕК курсты сатып алған оқушыларға қолжетімді. Сатып алмағандар үшін «Сұрақтар қоры» мен «AI генерация» қолжетімді.
              </span>
            </div>
            <button
              type="button"
              onClick={() => setShowCoursePaywall(true)}
              className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs shrink-0 flex items-center gap-1 shadow-md transition-all"
            >
              <CreditCard className="w-3.5 h-3.5" />
              <span>Курсты сатып алу</span>
            </button>
          </div>
        )}

        {/* Mode Selector */}
        <div className="space-y-3">
          <label className="block text-xs font-black text-slate-300 uppercase tracking-wider">
            1. Ойын режимін таңдаңыз:
          </label>
          <div className="sg-modecards" role="radiogroup" aria-label="Ойын режимі">
            {[
              { id: 'hotseat', icon: Flame, tone: 'orange', label: 'Ыстық орындық', desc: 'Бөтелке таңдайды, класс сұрайды' },
              { id: 'quiz', icon: Skull, tone: 'pink', label: 'Ең ақылды аман қалады', desc: '3 өмір · 15 секунд · соңғы қалған жеңеді' },
              { id: 'teacher', icon: GraduationCap, tone: 'green', label: 'Мен мұғаліммін', desc: 'Бор тақта, сұрақ, кездейсоқ оқушы' },
              { id: 'whoknows', icon: Zap, tone: 'yellow', label: 'Кім бірінші?', desc: 'Батырманы бірінші бас' },
              { id: 'battle', icon: Swords, tone: 'blue', label: 'Battle', desc: '1v1 дуэль' }
            ].map((m) => {
              const Icon = m.icon;
              return (
                <button
                  key={m.id}
                  type="button"
                  role="radio"
                  aria-checked={selectedMode === m.id}
                  className="sg-modecard"
                  data-tone={m.tone}
                  onClick={() => {
                    setSelectedMode(m.id as EducationalGameMode);
                    if (onSwitchMode) onSwitchMode(m.id);
                  }}
                >
                  <span className="sg-modecard-icon"><Icon size={22} /></span>
                  <strong>{m.label}</strong>
                  <small>{m.desc}</small>
                </button>
              );
            })}
          </div>
        </div>

        {/* Source Selector */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label className="block text-xs font-black text-slate-300 uppercase tracking-wider">
              2. Сұрақтар көзі:
            </label>
            {!hasCourseAccess && (
              <span className="text-[10px] font-bold text-amber-400 flex items-center gap-1">
                <Lock className="w-3 h-3" />
                <span>Али курсы құлыптаулы</span>
              </span>
            )}
          </div>

          <div className="grid grid-cols-3 gap-2">
            {[
              {
                id: 'ali_courses',
                label: '🎓 Алидың курстары',
                sub: hasCourseAccess ? 'Тарих параграфтары' : '🔒 Тек сатып алғандарға',
                isLocked: !hasCourseAccess
              },
              { id: 'bank', label: '📚 Сұрақтар қоры', sub: 'Барлық базадан (Тегін)', isLocked: false },
              { id: 'ai', label: '🤖 AI генерация', sub: 'Тақырып бойынша (Тегін)', isLocked: false }
            ].map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  if (s.isLocked) {
                    safePlaySound('playWrong');
                    setShowCoursePaywall(true);
                  } else {
                    setQuestionSource(s.id as any);
                  }
                }}
                className={`p-3 rounded-2xl border text-center transition-all relative ${
                  s.isLocked
                    ? 'bg-slate-900/60 border-slate-800 text-slate-400 hover:border-amber-500/40 cursor-pointer opacity-80'
                    : questionSource === s.id
                    ? 'bg-amber-500 text-slate-950 font-black border-amber-400 shadow-md'
                    : 'bg-slate-800/80 border-slate-700 text-slate-300 hover:text-white'
                }`}
              >
                {s.isLocked && (
                  <span className="absolute top-2 right-2 p-1 rounded-md bg-amber-500/20 text-amber-400">
                    <Lock className="w-3 h-3" />
                  </span>
                )}
                <div className="text-xs font-black">{s.label}</div>
                <div className="text-[10px] opacity-80 mt-0.5">{s.sub}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Paragraph & Grade Selection when ali_courses is picked */}
        {questionSource === 'ali_courses' && (
          <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-white">Пән: Қазақстан тарихы</span>
              <div className="flex items-center gap-1.5 bg-slate-900 p-1 rounded-xl border border-slate-800">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedGrade(6);
                    setSelectedParagraph('§1');
                  }}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                    selectedGrade === 6 ? 'bg-amber-500 text-slate-950' : 'text-slate-400'
                  }`}
                >
                  6-сынып
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedGrade(10);
                    setSelectedParagraph('§1–2');
                  }}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                    selectedGrade === 10 ? 'bg-amber-500 text-slate-950' : 'text-slate-400'
                  }`}
                >
                  10-сынып
                </button>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-400 mb-1.5">
                Параграфты таңдаңыз:
              </label>
              <select
                value={selectedParagraph}
                onChange={(e) => setSelectedParagraph(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs font-semibold text-white focus:outline-none focus:border-amber-400"
              >
                {availableParagraphs.map((p) => (
                  <option key={p.paragraphNumber} value={p.paragraphNumber}>
                    {p.paragraphNumber}: {p.title} ({p.questionCount} сұрақ)
                  </option>
                ))}
                <option value="ALL">Барлық параграфтардан аралас</option>
              </select>
            </div>
          </div>
        )}

        {/* Question Count Selector */}
        <div className="space-y-2">
          <label className="block text-xs font-black text-slate-300 uppercase tracking-wider">
            3. Сұрақтар саны:
          </label>
          <div className="grid grid-cols-4 gap-2">
            {[5, 10, 15, 20].map((count) => (
              <button
                key={count}
                type="button"
                onClick={() => setQuestionCount(count)}
                className={`py-2.5 rounded-xl border text-xs font-black transition-all ${
                  questionCount === count
                    ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-md'
                    : 'bg-slate-800 border-slate-700 text-slate-300 hover:text-white'
                }`}
              >
                {count} сұрақ
              </button>
            ))}
          </div>
        </div>

        {/* Start Lobby or Fast Start Buttons (Accessible to Everyone) */}
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <button
            onClick={() => handleCreateGameLobby(true)}
            disabled={isSettingUp}
            className="w-full sm:flex-1 py-4 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-sm sm:text-base flex items-center justify-center gap-2 shadow-xl shadow-amber-500/20 transition-all active:scale-[0.99] disabled:opacity-50"
          >
            {isSettingUp ? <Loader2 className="w-5 h-5 animate-spin" /> : <Play className="w-5 h-5 fill-current" />}
            <span>Бірден бастау! (Fast Start) 🚀</span>
          </button>

          <button
            onClick={() => handleCreateGameLobby(false)}
            disabled={isSettingUp}
            className="w-full sm:w-auto px-6 py-4 rounded-2xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all disabled:opacity-50"
          >
            <Users className="w-4 h-4 text-amber-400" />
            <span>Лоббиге өту</span>
          </button>
        </div>
      </div>
    );
  }

  // ========================================================
  // 2. LOBBY VIEW
  // ========================================================
  if (activeQuiz.status === 'lobby') {
    return (
      <div className="sr-game sr-game-setup p-4 sm:p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-6">
        <AliCuratorReaction
          reactionType="starting"
          customMessage="Окей, бүгін кім мықты екенін көреміз 😎 Барлық ойыншылар дайын болса, бастаймыз!"
        />

        <div className="p-4 rounded-2xl bg-slate-950/70 border border-amber-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded bg-amber-500/20 text-amber-300">
              {activeQuiz.title}
            </span>
            <h3 className="text-base font-black text-white mt-1">
              Сұрақтар саны: {activeQuiz.questions?.length || 20} | Режим: {activeQuiz.gameMode}
            </h3>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Users className="w-4 h-4 text-amber-400" />
            <span>{onlineParticipants.length} ойыншы онлайн</span>
          </div>
        </div>

        {/* Players in Lobby */}
        <div>
          <label className="block text-xs font-black text-slate-400 uppercase tracking-wider mb-2">
            Қосылған ойыншылар:
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {onlineParticipants.map((p) => (
              <div
                key={p.uid}
                className="p-3 rounded-2xl bg-slate-800/80 border border-slate-700 flex items-center gap-2.5"
              >
                <span className="text-2xl"><AvatarFace avatar={p.avatar} fallback="👤" /></span>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-white truncate">{p.name}</div>
                  <div className="text-[10px] text-emerald-400 font-semibold flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    <span>Дайын</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Start Game Button (Accessible to all participants so no one gets stuck) */}
        <button
          onClick={handleStartGame}
          className="w-full py-4 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-base flex items-center justify-center gap-2 shadow-xl shadow-amber-500/20 active:scale-[0.99] transition-all"
        >
          <Play className="w-5 h-5 fill-current" />
          <span>Ойынды бастау! (Start game) 🔥</span>
        </button>
      </div>
    );
  }

  // ========================================================
  // 3. FINISHED / RESULTS VIEW
  // ========================================================
  if (activeQuiz.status === 'finished') {
    // Count real answers (scores can include speed bonuses or spoken hot-seat answers).
    const myAnswers = Object.values(activeQuiz.answers?.[currentUser.id] || {});
    const usesAnswerLog = ['quiz', 'teacher'].includes(activeQuiz.gameMode) && myAnswers.length > 0;
    const totalQuestions = usesAnswerLog ? myAnswers.length : activeQuiz.questions?.length || 20;
    const myScore = usesAnswerLog ? myAnswers.filter((a: any) => a?.isCorrect).length : activeQuiz.scores?.[currentUser.id] || 0;
    const accuracy = Math.round((myScore / Math.max(1, totalQuestions)) * 100);

    return (
      <div className="sr-game sr-game-result p-4 sm:p-6 rounded-3xl bg-slate-900 border border-amber-500/30 space-y-6">
        <AliCuratorReaction
          reactionType="victory"
          customMessage="Мәәә, мынаны жақсы ойнадыңдар 🔥 Сендер нағыз грант иегерісіңдер!"
          subtext="Барлық қатысушыларға нәтижелер сақталды"
        />

        <div className="p-4 rounded-2xl bg-gradient-to-b from-amber-950/30 via-slate-950 to-slate-950 border border-amber-500/20 space-y-3">
          <div className="text-center pb-2">
            <span className="text-4xl">🏆</span>
            <h3 className="text-lg font-black text-white mt-1">Ойын нәтижелері</h3>
            <p className="text-xs text-slate-400">
              {activeQuiz.gameMode === 'battle' ? (
                <>Дуэльдегі жеңістеріңіз: <strong className="text-amber-400">{Math.round(myScore / 3)}</strong></>
              ) : ['hotseat', 'whoknows'].includes(activeQuiz.gameMode) ? (
                <>Сіздің дұрыс жауаптарыңыз: <strong className="text-amber-400">{myScore}</strong></>
              ) : (
                <>Сіздің нәтижеңіз: <strong className="text-amber-400">{myScore}/{totalQuestions}</strong> ({accuracy}%)</>
              )}
            </p>
          </div>

          <SquadPodium quiz={activeQuiz} players={squadPlayers} me={{ uid: currentUser.id, name: currentUser.name || 'Оқушы', avatar: currentUser.avatar }} />

          <div className="space-y-2" hidden={['hotseat', 'teacher', 'quiz', 'whoknows', 'battle'].includes(activeQuiz.gameMode)}>
            {sortedScores.map((player, idx) => (
              <div
                key={player.uid}
                className={`p-3 rounded-2xl border flex items-center justify-between ${
                  idx === 0
                    ? 'bg-amber-500/20 border-amber-500/40 text-amber-300'
                    : 'bg-slate-850 border-slate-700/80 text-white'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-base font-black text-amber-400 w-5">
                    {idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `${idx + 1}.`}
                  </span>
                  <span className="text-2xl"><AvatarFace avatar={player.avatar} /></span>
                  <div>
                    <div className="text-xs font-bold">{player.name}</div>
                    <div className="text-[10px] text-slate-400">
                      {Math.round((player.score / Math.max(1, totalQuestions)) * 100)}% дәлдік
                    </div>
                  </div>
                </div>
                <div className="text-sm font-black text-amber-400">
                  {player.score} ұпай
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Mistakes Section */}
        {localMistakes.length > 0 && (
          <div className="p-4 rounded-2xl bg-rose-950/30 border border-rose-500/30 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-400" />
                <h4 className="text-xs font-black text-white uppercase tracking-wider">
                  Жіберілген қателер ({localMistakes.length}):
                </h4>
              </div>
              <button
                onClick={handleSaveMistakesToBank}
                disabled={savedMistakesCount > 0}
                className="px-3 py-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/40 text-[11px] font-bold text-rose-300 flex items-center gap-1.5 transition-all"
              >
                <Check className="w-3.5 h-3.5" />
                <span>{savedMistakesCount > 0 ? 'Банкке сақталды ✓' : 'Қателер банкіне сақтау'}</span>
              </button>
            </div>

            <div className="space-y-2 max-h-56 overflow-y-auto pr-1 custom-scrollbar">
              {localMistakes.map((m, idx) => (
                <div key={idx} className="p-3 rounded-xl bg-slate-900 border border-rose-500/20 space-y-1.5 text-xs">
                  <p className="font-bold text-white leading-snug">{m.q.question}</p>
                  <div className="text-[11px] text-rose-300">
                    Сіздің жауабыңыз: {m.q.options.find((o) => o.id === m.selectedOptId)?.text || m.selectedOptId}
                  </div>
                  <div className="text-[11px] text-emerald-400 font-semibold">
                    Дұрыс жауап: {m.q.options.find((o) => o.id === m.q.correctAnswerId)?.text || m.q.correctAnswerId}
                  </div>
                  {m.q.explanation && (
                    <p className="text-[10px] text-slate-400 bg-slate-950/60 p-2 rounded-lg">
                      💡 {m.q.explanation}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex flex-col sm:flex-row items-center gap-3">
          <button
            onClick={handleSaveProgress}
            disabled={hasSavedProgress}
            className="w-full sm:flex-1 py-3.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 transition-all disabled:opacity-50"
          >
            <Check className="w-4 h-4" />
            <span>{hasSavedProgress ? 'Прогресс сақталды ✓' : 'Нәтижені сақтау (+75 XP)'}</span>
          </button>

          <button
            onClick={() => updateDoc(doc(db, 'studyRooms', room.id), { 'activeQuiz.status': 'idle' }).catch(() => {})}
            className="w-full sm:flex-1 py-3.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-white font-black text-xs sm:text-sm flex items-center justify-center gap-2 transition-all"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Тағы ойнау</span>
          </button>

          <button
            onClick={handleResetOrReturn}
            className="w-full sm:flex-1 py-3.5 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 transition-all"
          >
            <BookOpen className="w-4 h-4" />
            <span>Курсқа қайту ({activeQuiz?.paragraph || '§1–2'})</span>
          </button>
        </div>
      </div>
    );
  }

  // ========================================================
  // 4. IN PROGRESS GAMEPLAY VIEW
  // ========================================================
  if (!currentQuestion) {
    return (
      <div className="p-8 rounded-3xl bg-slate-900 border border-slate-800 text-center">
        <Loader2 className="w-8 h-8 animate-spin text-amber-500 mx-auto mb-2" />
        <p className="text-xs text-slate-400">Сұрақтар жүктелуде...</p>
      </div>
    );
  }

  // SQUAD LIVE games have their own stages.
  if (['hotseat', 'teacher', 'quiz', 'whoknows', 'battle'].includes(activeQuiz.gameMode)) {
    const props = {
      room,
      quiz: activeQuiz,
      players: squadPlayers,
      me: { uid: currentUser.id, name: currentUser.name || 'Оқушы', avatar: currentUser.avatar },
      canControl,
      onAnswered: recordAnswer,
      onXp: addXpNotification
    };
    const Stage = { hotseat: HotSeatGame, teacher: TeacherGame, quiz: SurvivalGame, whoknows: WhoKnowsGame, battle: BattleGame }[activeQuiz.gameMode as 'hotseat'] || SurvivalGame;
    return <Stage {...props} />;
  }

  // Hot Seat active check
  // (hot seat / teacher now have their own stages above; kept for older saved games)
  const isHotSeat = (activeQuiz.gameMode as string) === 'hotseat';
  const isTeacherMode = (activeQuiz.gameMode as string) === 'teacher';
  const isBattleMode = activeQuiz.gameMode === 'battle';
  const isWhoKnows = activeQuiz.gameMode === 'whoknows';

  // Permission to select answer
  const canAnswer = !isHotSeat || isCurrentActivePlayer;

  return (
    <div className="sr-game space-y-4" data-mode={activeQuiz.gameMode}>
      <header className="sr-game-header"><div><span>SQUAD LIVE / {hasSubmitted ? 'ТАЛҚЫЛАУ' : 'ЖАУАП БЕРУ'}</span><h2>{{hotseat:'Hot Seat',teacher:'Teacher Mode',battle:'Battle',whoknows:'Кім бірінші?',quiz:'Quiz Arena'}[activeQuiz.gameMode === 'sprint' ? 'quiz' : activeQuiz.gameMode || 'quiz'] || 'Quiz Arena'}</h2></div><span>{currentQIndex + 1} / {activeQuiz.questions.length}</span></header>
      {/* Dynamic Ali Curator Reaction Widget */}
      <AliCuratorReaction
        reactionType={curatorReaction.type}
        customMessage={curatorReaction.message}
        subtext={curatorReaction.subtext}
      />

      {/* 👨‍🏫 TEACHER MODE BANNER & INTERACTION */}
      {isTeacherMode && (
        <div className="p-4 rounded-3xl bg-gradient-to-r from-amber-950/40 via-slate-900 to-slate-900 border border-amber-500/30 space-y-3">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="p-2.5 rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/30 text-2xl">
                👨‍🏫
              </span>
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-amber-400">
                  {isCurrentTeacher ? 'СІЗ БҮГІНГІ МҰҒАЛІМСІЗ!' : 'Қазір мұғалім түсіндіруде:'}
                </span>
                <h4 className="text-sm sm:text-base font-black text-white">
                  {teacherObj.name} {isCurrentTeacher && '(Сіз)'}
                </h4>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {/* 60s explanation timer */}
              <div className="flex items-center gap-1.5 bg-slate-950/70 px-3 py-1.5 rounded-xl border border-slate-800 text-xs font-mono font-bold text-white">
                <Clock className="w-3.5 h-3.5 text-amber-400" />
                <span>{teacherTimerSec}с</span>
                {isCurrentTeacher && (
                  <button
                    onClick={() => setIsTeacherTimerRunning(!isTeacherTimerRunning)}
                    className="ml-1 text-[10px] px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold"
                  >
                    {isTeacherTimerRunning ? 'Үзіліс' : 'Бастау'}
                  </button>
                )}
              </div>

              {/* Rotate Teacher button */}
              <button
                onClick={handleRotateTeacher}
                className="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold flex items-center gap-1 transition-all"
                title="Мұғалімді ауыстыру"
              >
                <RotateCw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Кезек беру</span>
              </button>
            </div>
          </div>

          {/* Teacher Instructions vs Student Reaction Buttons */}
          {isCurrentTeacher ? (
            <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Mic className="w-4 h-4 text-amber-400 animate-pulse" />
                <span>Микрофон арқылы осы сұрақты достарыңызға түсіндіріңіз, содан соң бәрі жауап берсін!</span>
              </div>
              <span className="text-[10px] font-black uppercase bg-amber-500 text-slate-950 px-2 py-0.5 rounded-md shrink-0">
                +20 XP бонус
              </span>
            </div>
          ) : (
            <div className="p-3 rounded-2xl bg-slate-950/60 border border-slate-800 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs text-slate-300 font-medium">
                Мұғалімді бағалаңыз (досыңызға ұпай сыйлаңыз):
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => handleRateTeacher('good')}
                  disabled={teacherRated}
                  className="px-2.5 py-1 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 text-xs font-bold flex items-center gap-1 disabled:opacity-50"
                >
                  <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                  <span>Түсінікті (+5)</span>
                </button>
                <button
                  onClick={() => handleRateTeacher('example')}
                  disabled={teacherRated}
                  className="px-2.5 py-1 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 text-xs font-bold flex items-center gap-1 disabled:opacity-50"
                >
                  <Sparkles className="w-3 h-3 text-amber-400" />
                  <span>Мысал (+5)</span>
                </button>
                <button
                  onClick={() => handleRateTeacher('great')}
                  disabled={teacherRated}
                  className="px-2.5 py-1 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-500/40 text-xs font-bold flex items-center gap-1 disabled:opacity-50"
                >
                  <ThumbsUp className="w-3 h-3" />
                  <span>Жарайсың! (+10)</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ⚔️ BATTLE MODE BANNER */}
      {isBattleMode && (
        <div className="p-4 rounded-3xl bg-gradient-to-r from-red-950/40 via-slate-900 to-indigo-950/40 border border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="text-2xl"><AvatarFace avatar={currentUser.avatar} fallback="👤" /></span>
            <div>
              <div className="text-xs font-black text-white">{currentUser.name} (Сіз)</div>
              <div className="text-xs font-bold text-amber-400">{activeQuiz.scores?.[currentUser.id] || 0} ұпай</div>
            </div>
          </div>

          <div className="p-2 rounded-2xl bg-slate-800/80 border border-slate-700 flex items-center gap-1.5">
            <Swords className="w-4 h-4 text-amber-400 animate-pulse" />
            <span className="text-[11px] font-black uppercase text-amber-300 tracking-wider">ДУЭЛЬ / 1v1</span>
          </div>

          <div className="flex items-center gap-2.5 text-right">
            <div>
              <div className="text-xs font-black text-white">
                {onlineParticipants.find((p) => p.uid !== currentUser.id)?.name || 'Қарсылас'}
              </div>
              <div className="text-xs font-bold text-indigo-400">
                {activeQuiz.scores?.[onlineParticipants.find((p) => p.uid !== currentUser.id)?.uid || ''] || 0} ұпай
              </div>
            </div>
            <span className="text-2xl">
              <AvatarFace avatar={onlineParticipants.find((p) => p.uid !== currentUser.id)?.avatar} fallback="⚔️" />
            </span>
          </div>
        </div>
      )}

      {/* Mode Specific Banner: Hot Seat */}
      {isHotSeat && (
        <div className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 ${
          isCurrentActivePlayer
            ? 'bg-orange-500/20 border-orange-500/40 text-orange-200'
            : 'bg-slate-950/70 border-slate-800 text-slate-300'
        }`}>
          <div className="flex items-center gap-2.5">
            <span className="p-1.5 rounded-xl bg-orange-500/20 text-orange-400">
              <Flame className="w-5 h-5 animate-pulse" />
            </span>
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-orange-400">
                {isCurrentActivePlayer ? '🔥 СІЗ ЫСТЫҚ ОРЫНДАСЫЗ!' : 'Қазір жауап беріп жатқан оқушы:'}
              </span>
              <h4 className="text-xs sm:text-sm font-black text-white">
                {activePlayerObj.name} {isCurrentActivePlayer && '(Сіз)'}
              </h4>
            </div>
          </div>

          {!isCurrentActivePlayer && (
            <span className="text-[10px] font-bold text-slate-400 bg-slate-800 px-2.5 py-1 rounded-lg">
              Бақылаушы режимі 👀
            </span>
          )}
        </div>
      )}

      {/* Who Knows Buzzer Banner */}
      {isWhoKnows && (
        <div className="p-4 rounded-3xl bg-amber-950/30 border border-amber-500/30 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Zap className="w-6 h-6 text-amber-400 animate-bounce" />
            <div>
              <span className="text-[10px] font-black text-amber-400 uppercase tracking-wider">⚡ Кім бірінші?</span>
              <div className="text-xs sm:text-sm font-bold text-white">
                {activeQuiz.buzzerWinnerId
                  ? `Жауап беру құқығы: ${activeQuiz.buzzerWinnerName}`
                  : 'Батырманы бірінші басқан оқушы жауап береді!'}
              </div>
            </div>
          </div>
          {!activeQuiz.buzzerWinnerId ? (
            <button
              onClick={handleHitBuzzer}
              className="px-5 py-3 rounded-2xl bg-rose-500 hover:bg-rose-400 text-white font-black text-xs sm:text-sm animate-pulse shadow-xl shadow-rose-500/30 transition-all active:scale-95"
            >
              🚨 Мен білемін!
            </button>
          ) : (
            canControl && (
              <button
                onClick={handleResetBuzzer}
                className="px-3 py-1.5 rounded-xl bg-slate-800 text-slate-300 text-xs font-bold"
              >
                Қайтару
              </button>
            )
          )}
        </div>
      )}

      {saveError && <div className="sr-notice" role="alert">{saveError}</div>}
      {submitting && <p role="status" className="text-sm text-slate-400">Жауап сақталуда…</p>}
      {/* Main Question Card (High Contrast, Large Typography) */}
      <div className="sr-question space-y-4">
        {/* Question Header & Counter */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-black px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
              Сұрақ {currentQIndex + 1}/{activeQuiz.questions.length}
            </span>
            {currentQuestion.sourceTopic && (
              <span className="text-[10px] font-semibold text-slate-400 truncate max-w-[140px]">
                {currentQuestion.sourceTopic}
              </span>
            )}
          </div>

          <div className="text-xs font-mono font-bold text-amber-400">
            {activeQuiz.scores?.[currentUser.id] || 0} ұпай
          </div>
        </div>

        {/* Question Text */}
        <p className="text-sm sm:text-base font-bold text-white leading-relaxed">
          {currentQuestion.question}
        </p>

        {/* Options List (Mobile First, large tap targets min-h-[52px]) */}
        <div className="sr-answers pt-2">
          {currentQuestion.options.map((opt, idx) => {
            const isSelected = selectedOptionId === opt.id;
            const isCorrect = opt.id === currentQuestion.correctAnswerId;
            const letter = ['A', 'B', 'C', 'D', 'E'][idx] || `${idx + 1}`;

            let buttonStyle = 'bg-slate-850 hover:bg-slate-800 text-slate-200 border-slate-700/80';

            if (hasSubmitted) {
              if (isCorrect) {
                buttonStyle = 'bg-emerald-500/20 border-emerald-500 text-emerald-300 font-bold';
              } else if (isSelected && !isCorrect) {
                buttonStyle = 'bg-rose-500/20 border-rose-500 text-rose-300 font-bold';
              } else {
                buttonStyle = 'bg-slate-900 border-slate-800 text-slate-500 opacity-60';
              }
            } else if (isSelected) {
              buttonStyle = 'bg-amber-500/20 border-amber-500 text-amber-300 font-bold';
            }

            return (
              <button
                key={opt.id}
                data-state={hasSubmitted ? (isCorrect ? 'correct' : isSelected ? 'wrong' : 'idle') : isSelected ? 'selected' : 'idle'}
                aria-pressed={isSelected}
                type="button"
                onClick={() => canAnswer && handleSubmitAnswer(opt.id)}
                disabled={submitting || hasSubmitted || !canAnswer}
                className={`w-full min-h-[52px] p-3.5 sm:p-4 rounded-2xl border text-left flex items-center gap-3 transition-all duration-150 active:scale-[0.98] ${buttonStyle} ${
                  !canAnswer ? 'opacity-70 cursor-not-allowed' : 'cursor-pointer'
                }`}
              >
                <span
                  className={`w-7 h-7 rounded-xl flex items-center justify-center text-xs font-black shrink-0 ${
                    hasSubmitted && isCorrect
                      ? 'bg-emerald-500 text-slate-950'
                      : hasSubmitted && isSelected && !isCorrect
                      ? 'bg-rose-500 text-white'
                      : isSelected
                      ? 'bg-amber-500 text-slate-950'
                      : 'bg-slate-800 text-slate-300'
                  }`}
                >
                  {letter}
                </span>

                <span className="text-xs sm:text-sm font-semibold flex-1 leading-snug">
                  {opt.text}
                </span>

                {hasSubmitted && <small className="sr-votes">{Object.values(activeQuiz.answers || {}).filter(answer => answer[currentQIndex]?.optionId === opt.id).length} жауап</small>}
                {hasSubmitted && isCorrect && (
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                )}
                {hasSubmitted && isSelected && !isCorrect && (
                  <XCircle className="w-5 h-5 text-rose-400 shrink-0" />
                )}
              </button>
            );
          })}
        </div>

        {/* Spectator notice for Hot Seat */}
        {isHotSeat && !isCurrentActivePlayer && !hasSubmitted && (
          <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 text-center text-xs text-slate-400">
            👀 <strong className="text-white">{activePlayerObj.name}</strong> ойланып жатыр... Сіз бақылаушысыз.
          </div>
        )}

        {/* Explanation card after submit */}
        {hasSubmitted && currentQuestion.explanation && (
          <div className="sr-discussion p-4 rounded-2xl bg-slate-950/70 border border-slate-800 text-xs text-slate-300 leading-relaxed">
            <span className="font-bold text-amber-400 block mb-1">💡 Түсіндірме:</span>
            {currentQuestion.explanation}
          </div>
        )}

        {/* Next Question / Next Player Button (Available once answered, accessible to players) */}
        {hasSubmitted && (
          <div className="pt-2 flex items-center justify-between gap-3">
            <span className="text-xs text-slate-400 font-medium hidden sm:inline">
              Жауабыңыз қабылданды ✓
            </span>
            <button
              onClick={handleNextStep}
              className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 active:scale-95 transition-all"
            >
              <span>
                {currentQIndex + 1 >= activeQuiz.questions.length ? 'Сайысты аяқтау 🏆' : 'Келесі сұраққа өту ➔'}
              </span>
            </button>
          </div>
        )}
      </div>

      {/* Course Paywall Modal */}
      {showCoursePaywall && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-200">
          <div className="bg-slate-900 border border-amber-500/30 rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl space-y-5 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
                  <Lock className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-black text-white">Али курсының сұрақтары</h3>
                  <p className="text-xs text-amber-400 font-bold">Тек курсты сатып алғандарға</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowCoursePaywall(false)}
                className="text-slate-400 hover:text-white p-2 rounded-xl"
              >
                ✕
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-slate-800/80 border border-slate-700/80 text-xs text-slate-300 space-y-2 leading-relaxed">
              <p>
                Видеоқоңыраудағы <strong>6 және 10-сынып Қазақстан тарихының авторлық параграф сұрақтары</strong> тек курсты сатып алған оқушыларға қолжетімді.
              </p>
              <p className="text-amber-300 font-semibold">
                Курсты сатып алмаған оқушылар «Сұрақтар қоры» мен «AI генерация» сұрақтарын тегін қолдана алады.
              </p>
            </div>

            {/* Payment Details */}
            <div className="p-4 rounded-2xl bg-gradient-to-br from-amber-500/10 to-amber-900/10 border border-amber-500/20 space-y-2.5 text-xs">
              <div className="flex items-center justify-between text-slate-400">
                <span>Kaspi аударым:</span>
                <span className="font-mono font-bold text-white text-sm">+7 778 782 7809</span>
              </div>
              <div className="flex items-center justify-between text-slate-400">
                <span>Алушы:</span>
                <span className="font-bold text-white">Далелхан Әли</span>
              </div>
              <div className="flex items-center justify-between text-slate-400">
                <span>Курс бағасы:</span>
                <span className="font-extrabold text-amber-400 text-sm">14 990 ₸</span>
              </div>
            </div>

            <div className="space-y-2 pt-1">
              <a
                href="https://wa.me/77787827809?text=Сәлеметсіз бе! Алидың Қазақстан тарихы курсын сатып алғым келеді."
                target="_blank"
                rel="noreferrer"
                className="w-full py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs flex items-center justify-center gap-2 shadow-lg transition-all"
              >
                <span>WhatsApp арқылы жазу & Сатып алу</span>
                <ExternalLink className="w-4 h-4" />
              </a>

              <button
                type="button"
                onClick={() => {
                  setShowCoursePaywall(false);
                  setQuestionSource('bank');
                  setActiveTab('ali_course');
                }}
                className="w-full py-3 rounded-2xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 font-bold text-xs flex items-center justify-center gap-2 border border-amber-500/30 transition-all"
              >
                <BookOpen className="w-4 h-4" />
                <span>Курс бөліміне шолу жасау</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowCoursePaywall(false);
                  setQuestionSource('bank');
                }}
                className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold transition-all"
              >
                «Сұрақтар қорымен» ойнау (Тегін)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
