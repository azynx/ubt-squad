import React, { useState } from 'react';
import {
  Flame,
  Zap,
  GraduationCap,
  Trophy,
  Swords,
  BookOpen,
  Clock,
  Sparkles,
  HelpCircle
} from 'lucide-react';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../../../lib/firebase';
import { Question, StudyRoom, StudyRoomPresence, EducationalGameMode } from '../../../types';
import { HotSeatStage } from './games/HotSeatStage';
import { QuizArenaStage } from './games/QuizArenaStage';
import { WhoKnowsStage } from './games/WhoKnowsStage';
import { TeacherModeStage } from './games/TeacherModeStage';
import { safePlaySound } from '../../../utils/mediaUtils';

interface GameStageProps {
  room: StudyRoom;
  activeMode: EducationalGameMode | string;
  onlineParticipants: StudyRoomPresence[];
  currentUserId: string;
  currentUserName: string;
  currentUserAvatar?: string;
  isHost: boolean;
  onCloseGame: () => void;
  onSpotlightUidChange: (uid: string | null) => void;
  onSwitchMode: (mode: string) => void;
  onAddXp?: (amount: number, message: string) => void;
}

export const GameStage: React.FC<GameStageProps> = ({
  room,
  activeMode,
  onlineParticipants,
  currentUserId,
  currentUserName,
  currentUserAvatar,
  isHost,
  onCloseGame,
  onSpotlightUidChange,
  onSwitchMode,
  onAddXp
}) => {
  const activeQuiz = room.activeQuiz;

  // Fallback sample questions if not loaded yet
  const questions: Question[] = activeQuiz?.questions && activeQuiz.questions.length > 0
    ? activeQuiz.questions
    : [
        {
          id: 'sample-q-1',
          question: 'Қазақ хандығының құрылған жылы және алғашқы хандары кімдер?',
          questionText: 'Қазақ хандығының құрылған жылы және алғашқы хандары кімдер?',
          topicName: 'Қазақстан тарихы · XV ғасыр',
          options: [
            { id: 'opt-a', text: '1465 ж. — Керей мен Жәнібек', isCorrect: true },
            { id: 'opt-b', text: '1511 ж. — Қасым хан', isCorrect: false },
            { id: 'opt-c', text: '1723 ж. — Ақтабан шұбырынды', isCorrect: false },
            { id: 'opt-d', text: '1395 ж. — Тоқтамыс пен Темір', isCorrect: false }
          ],
          correctAnswer: 'opt-a',
          subjectId: 'history-kz' as any
        },
        {
          id: 'sample-q-2',
          question: 'Арифметикалық прогрессияның d=4, a1=3 болғандағы a10 мүшесін табыңыз:',
          questionText: 'Арифметикалық прогрессияның d=4, a1=3 болғандағы a10 мүшесін табыңыз:',
          topicName: 'Математикалық сауаттылық',
          options: [
            { id: 'opt-a', text: '39', isCorrect: true },
            { id: 'opt-b', text: '43', isCorrect: false },
            { id: 'opt-c', text: '36', isCorrect: false },
            { id: 'opt-d', text: '40', isCorrect: false }
          ],
          correctAnswer: 'opt-a',
          subjectId: 'math' as any
        }
      ];

  const questionIndex = activeQuiz?.currentQuestionIndex || 0;
  const currentQuestion = questions[questionIndex % questions.length];

  // Hot Seat reactions state
  const [reactions, setReactions] = useState<Record<string, number>>({});

  // 1. Next question handler
  const handleNextQuestion = async () => {
    const nextIdx = (questionIndex + 1) % questions.length;
    safePlaySound('playChime');

    // Rotate spotlight to next participant if Hot Seat
    if (activeMode === 'hotseat' && onlineParticipants.length > 0) {
      const nextParticipant = onlineParticipants[nextIdx % onlineParticipants.length];
      onSpotlightUidChange(nextParticipant?.uid || null);
    }

    try {
      await updateDoc(doc(db, 'studyRooms', room.id), {
        'activeQuiz.currentQuestionIndex': nextIdx,
        'activeQuiz.buzzerWinnerId': null,
        'activeQuiz.buzzerWinnerName': null,
        'activeQuiz.buzzerWinnerAvatar': null,
        'activeQuiz.answers': {}
      });
      setReactions({});
    } catch (e) {
      console.warn('Next question update error:', e);
    }
  };

  // 2. Select answer in Quiz Arena
  const handleSelectAnswer = async (optionId: string, isCorrect: boolean) => {
    try {
      const newScore = isCorrect
        ? (activeQuiz?.scores?.[currentUserId] || 0) + 15
        : (activeQuiz?.scores?.[currentUserId] || 0);

      await updateDoc(doc(db, 'studyRooms', room.id), {
        [`activeQuiz.answers.${currentUserId}`]: {
          optionId,
          isCorrect,
          timestamp: Date.now()
        },
        [`activeQuiz.scores.${currentUserId}`]: newScore
      });

      if (isCorrect) {
        onAddXp?.(15, 'Квиз сұрағына дұрыс жауап! +15 XP 🏆');
      }
    } catch (e) {
      console.warn('Select answer update error:', e);
    }
  };

  // 3. Hot Seat handlers
  const handleHotSeatReaction = (key: string) => {
    setReactions((prev) => ({
      ...prev,
      [key]: (prev[key] || 0) + 1
    }));
  };

  const handleRotateHotSeatPlayer = () => {
    const nextIdx = (questionIndex + 1) % onlineParticipants.length;
    const nextPlayer = onlineParticipants[nextIdx];
    onSpotlightUidChange(nextPlayer?.uid || null);
    handleNextQuestion();
  };

  const handleCompleteExplanation = (xp: number) => {
    onAddXp?.(xp, 'Түсіндіру сәтті аяқталды! +50 XP 🔥');
  };

  // 4. Who Knows Buzzer Evaluation
  const handleHostJudgeBuzzer = async (isCorrect: boolean, winnerUid: string) => {
    try {
      const currentScore = activeQuiz?.scores?.[winnerUid] || 0;
      const updatedScore = isCorrect ? currentScore + 20 : Math.max(0, currentScore - 5);

      await updateDoc(doc(db, 'studyRooms', room.id), {
        [`activeQuiz.scores.${winnerUid}`]: updatedScore,
        'activeQuiz.buzzerWinnerId': isCorrect ? winnerUid : null // Clear if incorrect to allow others
      });

      if (isCorrect) {
        onAddXp?.(20, 'Дауыстап дұрыс жауап берілді! +20 XP ⚡');
      }
    } catch (e) {
      console.warn('Judge buzzer error:', e);
    }
  };

  // 5. Teacher Mode Handlers
  const handleRotateTeacher = () => {
    const nextIdx = (questionIndex + 1) % onlineParticipants.length;
    const nextTeacher = onlineParticipants[nextIdx];
    onSpotlightUidChange(nextTeacher?.uid || null);
  };

  const handleCallOnStudent = (studentUid: string) => {
    safePlaySound('playChime');
    onSpotlightUidChange(studentUid);
    onAddXp?.(5, 'Студентке сөз берілді 🎙️');
  };

  const handleRateTeacher = (rating: 'good' | 'example' | 'great') => {
    const xp = rating === 'great' ? 10 : 5;
    onAddXp?.(xp, `Мұғалімді бағаладыңыз! +${xp} XP ⭐`);
  };

  // Determine stage to render
  switch (activeMode) {
    case 'hotseat':
      return (
        <HotSeatStage
          hotSeatUid={activeQuiz?.hotSeatStudentId || onlineParticipants[0]?.uid}
          question={currentQuestion}
          participants={onlineParticipants}
          currentUserId={currentUserId}
          isHost={isHost}
          reactions={reactions}
          onSendReaction={handleHotSeatReaction}
          onRotatePlayer={handleRotateHotSeatPlayer}
          onNextQuestion={handleNextQuestion}
          onCompleteExplanation={handleCompleteExplanation}
          onCloseGame={onCloseGame}
        />
      );

    case 'quiz':
      return (
        <QuizArenaStage
          question={currentQuestion}
          questionIndex={questionIndex}
          totalQuestions={questions.length}
          participants={onlineParticipants}
          currentUserId={currentUserId}
          isHost={isHost}
          userAnswers={activeQuiz?.answers || {}}
          scores={activeQuiz?.scores || {}}
          onSelectAnswer={handleSelectAnswer}
          onNextQuestion={handleNextQuestion}
          onCloseGame={onCloseGame}
        />
      );

    case 'whoknows':
      return (
        <WhoKnowsStage
          roomId={room.id}
          question={currentQuestion}
          questionIndex={questionIndex}
          totalQuestions={questions.length}
          participants={onlineParticipants}
          currentUserId={currentUserId}
          currentUserName={currentUserName}
          currentUserAvatar={currentUserAvatar}
          isHost={isHost}
          buzzerWinnerId={activeQuiz?.buzzerWinnerId}
          buzzerWinnerName={activeQuiz?.buzzerWinnerName}
          buzzerWinnerAvatar={activeQuiz?.buzzerWinnerAvatar}
          scores={activeQuiz?.scores || {}}
          onHostEvaluate={handleHostJudgeBuzzer}
          onNextQuestion={handleNextQuestion}
          onCloseGame={onCloseGame}
          onSpotlightWinner={(uid) => onSpotlightUidChange(uid)}
        />
      );

    case 'teacher':
      return (
        <TeacherModeStage
          teacherUid={activeQuiz?.teacherStudentId || onlineParticipants[0]?.uid}
          question={currentQuestion}
          questionIndex={questionIndex}
          totalQuestions={questions.length}
          participants={onlineParticipants}
          currentUserId={currentUserId}
          isHost={isHost}
          onRotateTeacher={handleRotateTeacher}
          onCallOnStudent={handleCallOnStudent}
          onNextQuestion={handleNextQuestion}
          onRateTeacher={handleRateTeacher}
          onCloseGame={onCloseGame}
        />
      );

    default:
      return null;
  }
};
