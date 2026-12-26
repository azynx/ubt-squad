import { useShellLanguage } from './shell/navigation';
import React, { useState, useEffect } from 'react';
import { AvatarFace } from './common/AvatarFace';
import {
  Swords,
  Trophy,
  Users,
  Clock,
  Sparkles,
  CheckCircle2,
  XCircle,
  Play,
  RotateCcw,
  Zap
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useApp } from '../context/AppContext';
import { Question } from '../types';
import { LETTERS, QzOption, QzPlate } from '../design/quiz/QuizKit';

export const FriendBattle = ({selected, select}: {selected: string; select: (id: string) => void}) => {
  const [lang] = useShellLanguage();
  const ru = lang === 'ru';
  const { questions, friends, currentUser, answerQuestion } = useApp();

  const [mode, setMode] = useState<'history' | 'math' | 'mixed'>('mixed');
  const [rival, setRival] = useState<typeof friends[number]>();
  const [battleState, setBattleState] = useState<'idle' | 'in_progress' | 'finished'>('idle');

  // Battle session
  const [battleQuestions, setBattleQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [myAnswers, setMyAnswers] = useState<boolean[]>([]);
  const [opponentAnswers, setOpponentAnswers] = useState<boolean[]>([]);
  const [myScore, setMyScore] = useState(0);
  const [opponentScore, setOpponentScore] = useState(0);
  const [timerSeconds, setTimerSeconds] = useState(120); // 2 min battle timer

  const opponent = battleState === 'idle' ? friends.find(f => f.id === selected) : rival;

  // Start battle
  const startBattle = () => {
    let pool = questions;
    if (mode === 'history') pool = questions.filter((q) => q.subjectId === 'history');
    if (mode === 'math') pool = questions.filter((q) => q.subjectId === 'math');

    // Pick 10 shuffled questions
    const shuffled = [...pool].sort(() => 0.5 - Math.random()).slice(0, 10);
    if (!shuffled.length) return;
    setRival(friends.find(f => f.id === selected));
    setBattleQuestions(shuffled);
    setCurrentIndex(0);
    setMyAnswers([]);
    setOpponentAnswers([]);
    setMyScore(0);
    setOpponentScore(0);
    setTimerSeconds(120);
    setBattleState('in_progress');
  };

  // Timer
  useEffect(() => {
    let timer: any;
    if (battleState === 'in_progress' && timerSeconds > 0) {
      timer = setInterval(() => setTimerSeconds((prev) => prev - 1), 1000);
    } else if (timerSeconds === 0 && battleState === 'in_progress') {
      finishBattle();
    }
    return () => clearInterval(timer);
  }, [battleState, timerSeconds]);

  // Handle user answer during battle
  const handleAnswer = (optionId: string) => {
    const q = battleQuestions[currentIndex];
    const isCorrect = (q.correctAnswerId ?? q.correctAnswer) === optionId;

    // Record answer in global stats & standardized learning event with battle source
    answerQuestion(q.id, optionId, 10, q, 'battle');

    // Scoring math: correctness + difficulty
    const diffBonus = q.difficulty === 'boss' ? 50 : q.difficulty === 'hard' ? 30 : q.difficulty === 'medium' ? 20 : 15;
    const gained = isCorrect ? diffBonus : 0;

    // Simulate opponent's answer with realistic probabilities based on friend's accuracy
    const oppCorrect = Math.random() * 100 < (opponent?.accuracy ?? 80);
    const oppGained = oppCorrect ? diffBonus : 0;

    const newMyAnswers = [...myAnswers, isCorrect];
    const newOppAnswers = [...opponentAnswers, oppCorrect];

    setMyAnswers(newMyAnswers);
    setOpponentAnswers(newOppAnswers);
    setMyScore((prev) => prev + gained);
    setOpponentScore((prev) => prev + oppGained);

    if (currentIndex + 1 < battleQuestions.length) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      finishBattle();
    }
  };

  const finishBattle = () => {
    setBattleState('finished');
    try {
      confetti({
        particleCount: 100,
        spread: 80,
        origin: { y: 0.6 }
      });
    } catch {
      // safe
    }
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-300">
      <div className="crew-invite">
        <div>
          <strong>{ru ? 'Тренировочная битва' : 'Жаттығу шайқасы'} · 2:00</strong>
          <p>{ru ? 'Ответы соперника моделируются по его точности.' : 'Қарсыластың жауаптары оның дәлдігіне қарай модельденеді.'}</p>
        </div>
        {battleState === 'idle' && (
          <button type="button" className="crew-action" onClick={startBattle}
            disabled={!questions.some(q => mode === 'mixed' || q.subjectId === mode)}>
            <Play size={17}/>{ru ? 'Начать' : 'Бастау'}
          </button>
        )}
      </div>

      {battleState === 'idle' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Mode Selection */}
          <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Zap className="w-4 h-4 text-amber-400" />
              <span>{ru ? '1. Выбери предмет' : '1. Шайқас пәнін таңдаңыз'}</span>
            </h3>

            <div className="space-y-2.5">
              {[
                { id: 'mixed', label: (ru ? 'Смешанный раунд' : 'Аралас (Тарих + Матсауат)'), desc: (ru ? 'История и математическая грамотность' : 'Тарих және математикалық сауаттылық') },
                { id: 'history', label: (ru ? 'История Казахстана' : '🇰🇿 Тек Қазақстан тарихы'), desc: (ru ? 'Даты, ханы и события' : '10 сұрақ: даталар, хандар және оқиғалар') },
                { id: 'math', label: (ru ? 'Математическая грамотность' : '🧮 Тек Математикалық сауаттылық'), desc: (ru ? 'Логика, проценты и диаграммы' : '10 есеп: логика, пайыз және диаграмма') }
              ].map((m) => (
                <button
                  key={m.id}
                  onClick={() => setMode(m.id as any)}
                  className={`w-full p-4 rounded-2xl border text-left transition-all ${
                    mode === m.id
                      ? 'bg-amber-500/15 border-amber-500 text-amber-200'
                      : 'bg-slate-850 border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <p className="font-bold text-sm text-white">{m.label}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{m.desc}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Opponent Selection */}
          <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Users className="w-4 h-4 text-amber-400" />
              <span>{ru ? '2. Выбери соперника' : '2. Қарсылас досты таңдаңыз'}</span>
            </h3>

            <div className="space-y-2">
              {!friends.length && <p className="crew-note">{ru ? 'Пока в команде только ты. Сыграй против бота.' : 'Әзірге командада жалғызсың. Ботпен ойна.'}</p>}
              {friends.map((friend) => (
                <button
                  key={friend.id}
                  onClick={() => select(friend.id)}
                  className={`w-full p-3.5 rounded-2xl border text-left flex items-center justify-between transition-all ${
                    selected === friend.id
                      ? 'bg-amber-500/15 border-amber-500 text-white'
                      : 'bg-slate-850 border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl"><AvatarFace avatar={friend.avatar} /></span>
                    <div>
                      <p className="font-bold text-xs sm:text-sm text-white">{friend.name}</p>
                      <p className="text-[11px] text-slate-400">{ru ? 'Точность' : 'Дәлдігі:'} {friend.accuracy}% • {friend.xp} XP</p>
                    </div>
                  </div>
                  <span className="text-xs font-mono font-bold text-amber-400">
                    🔥 {friend.streak} {ru ? 'дн.' : 'күн'}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Battle in Progress Mode */}
      {battleState === 'in_progress' && (
        <div className="space-y-5">
          {/* Battle scoreboard */}
          <div className="grid grid-cols-3 gap-3 p-4 sm:p-5 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl items-center text-center">
            {/* Player 1 (Me) */}
            <div className="space-y-1">
              <div className="text-2xl"><AvatarFace avatar={currentUser.avatar} /></div>
              <p className="text-xs font-bold text-white">{currentUser.name}</p>
              <p className="text-xl sm:text-2xl font-black text-amber-400 font-mono">{myScore} {ru ? 'очк.' : 'ұпай'}</p>
              <div className="flex justify-center gap-1">
                {myAnswers.map((ans, idx) => (
                  <span key={idx} className="text-xs">
                    {ans ? '🟢' : '🔴'}
                  </span>
                ))}
              </div>
            </div>

            {/* VS & Timer */}
            <div className="space-y-1.5 border-x border-slate-800 px-2">
              <span className="text-xs font-extrabold px-2.5 py-0.5 rounded bg-rose-500/20 text-rose-300">VS</span>
              <div className="flex items-center justify-center gap-1 text-xs font-mono font-bold text-sky-400">
                <Clock className="w-3.5 h-3.5" />
                <span>{formatTimer(timerSeconds)}</span>
              </div>
              <p className="text-[11px] text-slate-400">{ru ? 'Вопрос' : 'Сұрақ'} {currentIndex + 1} / {battleQuestions.length}</p>
            </div>

            {/* Player 2 (Opponent) */}
            <div className="space-y-1">
              <div className="text-2xl"><AvatarFace avatar={opponent?.avatar} /></div>
              <p className="text-xs font-bold text-white">{opponent?.name || 'SQUAD Bot'}</p>
              <p className="text-xl sm:text-2xl font-black text-sky-400 font-mono">{opponentScore} {ru ? 'очк.' : 'ұпай'}</p>
              <div className="flex justify-center gap-1">
                {opponentAnswers.map((ans, idx) => (
                  <span key={idx} className="text-xs">
                    {ans ? '🟢' : '🔴'}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Active Question Box */}
          {battleQuestions[currentIndex] && (
            <div className="qz" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 18 }}>
              <QzPlate
                key={currentIndex}
                className="qz-enter"
                tab={currentIndex + 1}
                shadow="var(--b-pink)"
                meta={
                  <>
                    {battleQuestions[currentIndex].topic && (
                      <span className="qz-chip">{battleQuestions[currentIndex].topic}</span>
                    )}
                    <span className="qz-chip">+{battleQuestions[currentIndex].xpReward} {ru ? 'очк.' : 'ұпай'}</span>
                  </>
                }
              >
                <h2 className="qz-question" id="battle-question">
                  {battleQuestions[currentIndex].question || battleQuestions[currentIndex].questionText}
                </h2>
              </QzPlate>

              <div className="qz-options" role="radiogroup" aria-labelledby="battle-question">
                {battleQuestions[currentIndex].options.map((opt, i) => (
                  <QzOption
                    key={opt.id}
                    letter={LETTERS[i] ?? opt.id}
                    text={opt.text}
                    onSelect={() => handleAnswer(opt.id)}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Battle Results Screen */}
      {battleState === 'finished' && (
        <div className="p-8 rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl text-center space-y-6 max-w-xl mx-auto animate-in zoom-in-95 duration-300">
          <div className="w-20 h-20 rounded-3xl bg-amber-500/20 text-amber-400 mx-auto flex items-center justify-center text-4xl shadow-xl shadow-amber-500/10">
            {myScore >= opponentScore ? '🏆' : '🤝'}
          </div>

          <div>
            <h2 className="text-2xl font-black text-white">
              {myScore > opponentScore
                ? (ru ? 'Победа!' : 'КЕРЕМЕТ ЖЕҢІС!')
                : myScore === opponentScore
                ? (ru ? 'Ничья!' : 'ДОСТЫҚ ТЕҢ ОЙЫН!')
                : (ru ? 'Хороший раунд!' : 'ЖАҚСЫ ШАЙҚАС БОЛДЫ!')}
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-1">
              {ru ? 'Правильных ответов' : 'Дұрыс жауаптар'} · {myAnswers.filter(Boolean).length}/{battleQuestions.length}
            </p>
          </div>

          {/* Results Comparison Table */}
          <div className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700/60 grid grid-cols-2 gap-4 text-xs">
            <div className="border-r border-slate-700/60 pr-2">
              <p className="text-slate-400 font-semibold mb-1">{currentUser.name} {ru ? '(ты)' : '(Сіз)'}</p>
              <p className="text-xl font-mono font-black text-amber-400">{myScore} {ru ? 'очк.' : 'ұпай'}</p>
              <p className="text-[11px] text-slate-300 mt-1">
                {ru ? 'Верно' : 'Дұрыс:'} {myAnswers.filter(Boolean).length} / {battleQuestions.length}
              </p>
            </div>

            <div className="pl-2">
              <p className="text-slate-400 font-semibold mb-1">{opponent?.name || 'SQUAD Bot'}</p>
              <p className="text-xl font-mono font-black text-sky-400">{opponentScore} {ru ? 'очк.' : 'ұпай'}</p>
              <p className="text-[11px] text-slate-300 mt-1">
                {ru ? 'Верно' : 'Дұрыс:'} {opponentAnswers.filter(Boolean).length} / {battleQuestions.length}
              </p>
            </div>
          </div>

          <div className="flex gap-3">
            <button
              onClick={startBattle}
              className="flex-1 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              <span>{ru ? 'Сыграть ещё' : 'Қайта ойнау'}</span>
            </button>
            <button
              onClick={() => setBattleState('idle')}
              className="px-6 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs border border-slate-700 transition-colors"
            >
              {ru ? 'К выбору' : 'Штабқа қайту'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
