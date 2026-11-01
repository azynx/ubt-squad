import React, { useState, useEffect } from 'react';
import { AvatarFace } from '../../../common/AvatarFace';
import {
  GraduationCap,
  Sparkles,
  Users,
  Clock,
  Mic,
  Star,
  ThumbsUp,
  RotateCw,
  Hand,
  CheckCircle2,
  ChevronRight,
  BookOpen,
  Award,
  ScreenShare,
  MessageSquare
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { Question, StudyRoomPresence } from '../../../../types';
import { safePlaySound } from '../../../../utils/mediaUtils';

interface TeacherModeStageProps {
  teacherUid?: string;
  question: Question;
  questionIndex: number;
  totalQuestions: number;
  participants: StudyRoomPresence[];
  currentUserId: string;
  isHost: boolean;
  onRotateTeacher: () => void;
  onCallOnStudent: (studentUid: string) => void;
  onNextQuestion: () => void;
  onRateTeacher: (rating: 'good' | 'example' | 'great') => void;
  onCloseGame: () => void;
}

export const TeacherModeStage: React.FC<TeacherModeStageProps> = ({
  teacherUid,
  question,
  questionIndex,
  totalQuestions,
  participants,
  currentUserId,
  isHost,
  onRotateTeacher,
  onCallOnStudent,
  onNextQuestion,
  onRateTeacher,
  onCloseGame
}) => {
  const [timerSec, setTimerSec] = useState<number>(60);
  const [isTimerRunning, setIsTimerRunning] = useState<boolean>(true);
  const [hasRated, setHasRated] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'problem' | 'notes' | 'hands'>('problem');
  const [teacherNotes, setTeacherNotes] = useState<string>('');

  const teacher = participants.find((p) => p.uid === teacherUid) || participants[0];
  const isMeTeacher = currentUserId === teacher?.uid;

  // Filter students with raised hands
  const raisedHands = participants.filter((p) => p.uid !== teacher?.uid && p.handRaised);

  // 60s explanation timer
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isTimerRunning && timerSec > 0) {
      timer = setInterval(() => {
        setTimerSec((prev) => {
          if (prev <= 1) {
            safePlaySound('playCountdownTick');
            return 0;
          }
          if (prev <= 5) safePlaySound('playCountdownTick');
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isTimerRunning, timerSec]);

  const handleRate = (type: 'good' | 'example' | 'great') => {
    if (hasRated) return;
    setHasRated(true);
    safePlaySound('playPop');
    onRateTeacher(type);
  };

  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col gap-4 p-3 sm:p-5 text-white animate-in fade-in duration-200">
      {/* Teacher Mode Card */}
      <div className="rounded-3xl bg-slate-900/90 border border-slate-800 p-5 sm:p-6 shadow-2xl backdrop-blur-xl">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-3">
            <span className="p-3 rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/30 text-2xl">
              👨‍🏫
            </span>
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-amber-400 flex items-center gap-2">
                <span>Teacher Mode · Мен мұғаліммін</span>
                <span className="text-slate-500">|</span>
                <span className="text-slate-300">
                  Сұрақ {questionIndex + 1} / {totalQuestions}
                </span>
              </div>
              <h3 className="text-sm sm:text-base font-black text-white flex items-center gap-2">
                <span>{teacher?.name}</span>
                {isMeTeacher && (
                  <span className="text-xs px-2 py-0.5 rounded-full bg-amber-500 text-slate-950 font-black">
                    Сіз бүгінгі мұғалімсіз
                  </span>
                )}
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* 60s explanation timer */}
            <div className="flex items-center gap-1.5 bg-slate-950/80 px-3 py-1.5 rounded-xl border border-slate-800 text-xs font-mono font-bold text-white">
              <Clock className="w-3.5 h-3.5 text-amber-400" />
              <span>{timerSec}с</span>
              {isMeTeacher && (
                <button
                  type="button"
                  onClick={() => setIsTimerRunning(!isTimerRunning)}
                  className="ml-1 text-[10px] px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold hover:bg-amber-500/30"
                >
                  {isTimerRunning ? 'Кідірту' : 'Бастау'}
                </button>
              )}
            </div>

            {/* Rotate Teacher button */}
            {isHost && (
              <button
                type="button"
                onClick={onRotateTeacher}
                className="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1 transition-all cursor-pointer"
                title="Кезек беру"
              >
                <RotateCw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Кезек беру</span>
              </button>
            )}

            <button
              type="button"
              onClick={onCloseGame}
              className="p-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-white text-xs cursor-pointer"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Tab Switcher: Problem, Whiteboard Notes, Raised Hands Queue */}
        <div className="flex items-center gap-2 mb-4 border-b border-slate-800 pb-2">
          <button
            type="button"
            onClick={() => setActiveTab('problem')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'problem'
                ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            Тапсырма шарты
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('notes')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'notes'
                ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            Мұғалім жазбалары (Түсіндіру тақтасы)
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('hands')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'hands'
                ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Hand className="w-3.5 h-3.5" />
            <span>Сұрақ қоюшылар</span>
            {raisedHands.length > 0 && (
              <span className="px-1.5 py-0.2 rounded-full bg-rose-500 text-white font-mono text-[10px]">
                {raisedHands.length}
              </span>
            )}
          </button>
        </div>

        {/* Content based on Active Tab */}
        {activeTab === 'problem' && (
          <div className="bg-slate-950/70 p-4 sm:p-5 rounded-2xl border border-slate-800/90 mb-4 space-y-3">
            <span className="text-xs font-bold text-amber-400 block">
              {question.topicName || 'ҰБТ талдау сұрағы:'}
            </span>
            <p className="text-sm sm:text-base font-medium text-slate-100 leading-relaxed">
              {question.question || question.questionText}
            </p>

            {/* Answer Options */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2">
              {question.options?.map((opt, idx) => (
                <div
                  key={opt.id}
                  className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-300 flex items-center gap-2"
                >
                  <span className="w-5 h-5 rounded-md bg-slate-800 flex items-center justify-center font-bold text-[10px] text-slate-400">
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span>{opt.text}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'notes' && (
          <div className="bg-slate-950/70 p-4 rounded-2xl border border-slate-800/90 mb-4 space-y-3">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span className="font-bold text-amber-400">Интерактивті тақта & Тұзақтар</span>
              <span>{isMeTeacher ? 'Мұнда түсіндірме жазыңыз' : 'Мұғалім жазбасы'}</span>
            </div>

            {isMeTeacher ? (
              <textarea
                value={teacherNotes}
                onChange={(e) => setTeacherNotes(e.target.value)}
                placeholder="1. Формула немесе ереже...&#10;2. ҰБТ-да жиі кездесетін қателік...&#10;3. Дұрыс жауаптың дәлелі..."
                rows={4}
                className="w-full p-3 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white focus:outline-none focus:border-amber-500 font-mono"
              />
            ) : (
              <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 text-xs text-slate-200 font-mono whitespace-pre-wrap min-h-[90px]">
                {teacherNotes || 'Мұғалім жазбасы әлі жазылмаған. Эфирде дауыстап тыңдаңыз.'}
              </div>
            )}
          </div>
        )}

        {activeTab === 'hands' && (
          <div className="bg-slate-950/70 p-4 rounded-2xl border border-slate-800/90 mb-4 space-y-3">
            <span className="text-xs font-bold text-amber-400 block">
              Қол көтерген оқушылар кезек күтуде:
            </span>
            {raisedHands.length === 0 ? (
              <div className="text-center py-6 text-xs text-slate-500">
                Әзірге ешкім қол көтермеді. Сұрағыңыз болса, төмендегі «Қол көтеру» түймесін басыңыз.
              </div>
            ) : (
              <div className="space-y-2">
                {raisedHands.map((student) => (
                  <div
                    key={student.uid}
                    className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="text-xl"><AvatarFace avatar={student.avatar} fallback="👤" /></span>
                      <span className="text-xs font-bold text-white">{student.name}</span>
                    </div>

                    {isMeTeacher && (
                      <button
                        type="button"
                        onClick={() => onCallOnStudent(student.uid)}
                        className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-black flex items-center gap-1 transition-all cursor-pointer active:scale-95"
                      >
                        <Mic className="w-3.5 h-3.5" />
                        <span>Сөз беру</span>
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Teacher Instructions vs Student Rating Bar */}
        {isMeTeacher ? (
          <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Mic className="w-4 h-4 text-amber-400 animate-pulse" />
              <span>Микрофон арқылы осы сұрақты командаңызға түсіндіріңіз. Сұрақ қойғандарға сөз беріңіз.</span>
            </div>
            <span className="text-[10px] font-black uppercase bg-amber-500 text-slate-950 px-2 py-0.5 rounded-md shrink-0">
              +25 XP мұғалімдік бонус
            </span>
          </div>
        ) : (
          <div className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-slate-300 font-medium">
              Мұғалімге баға беріңіз (досыңызға ұпай сыйлаңыз):
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleRate('good')}
                disabled={hasRated}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 text-xs font-bold flex items-center gap-1 disabled:opacity-50 transition-all cursor-pointer"
              >
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                <span>Түсінікті (+5)</span>
              </button>
              <button
                type="button"
                onClick={() => handleRate('example')}
                disabled={hasRated}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 text-xs font-bold flex items-center gap-1 disabled:opacity-50 transition-all cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>Жақсы мысал (+5)</span>
              </button>
              <button
                type="button"
                onClick={() => handleRate('great')}
                disabled={hasRated}
                className="px-3 py-1.5 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-500/40 text-xs font-bold flex items-center gap-1 disabled:opacity-50 transition-all cursor-pointer"
              >
                <ThumbsUp className="w-3.5 h-3.5" />
                <span>Керемет! (+10)</span>
              </button>
            </div>
          </div>
        )}

        {/* Host Next Question Footer */}
        {isHost && (
          <div className="pt-4 border-t border-slate-800/80 flex items-center justify-end mt-4">
            <button
              type="button"
              onClick={onNextQuestion}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <span>Келесі сұрақ</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
