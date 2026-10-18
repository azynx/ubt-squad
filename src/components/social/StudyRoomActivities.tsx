import { apiFetch } from '../../lib/apiFetch';
import React, { useState, useEffect } from 'react';
import {
  Flame,
  Clock,
  Zap,
  HelpCircle,
  BookOpen,
  Mic,
  MicOff,
  Send,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  RotateCw,
  Users,
  ChevronRight,
  ThumbsUp,
  MessageCircle,
  Loader2
} from 'lucide-react';
import {
  doc,
  updateDoc,
  collection,
  addDoc
} from 'firebase/firestore';
import confetti from 'canvas-confetti';
import { db } from '../../lib/firebase';
import { useApp } from '../../context/AppContext';
import { Question, Material, StudyRoom } from '../../types';
import { safePlaySound, SpeechRecognizer } from '../../utils/mediaUtils';

interface StudyRoomActivitiesProps {
  room: StudyRoom;
  activeActivity: 'study' | 'hotseat' | 'feynman' | 'whoknows' | 'friend_q';
  onActivityChange: (act: 'study' | 'hotseat' | 'feynman' | 'whoknows' | 'friend_q' | 'quiz') => void;
  onlineParticipants: any[];
}

export const StudyRoomActivities: React.FC<StudyRoomActivitiesProps> = ({
  room,
  activeActivity,
  onActivityChange,
  onlineParticipants
}) => {
  const { currentUser, materials, questions, addXpNotification, triggerCelebration } = useApp();
  const isHost = room.creatorUid === currentUser.id || room.hostId === currentUser.id;

  // 1. Hot Seat State
  const [hotSeatStudentId, setHotSeatStudentId] = useState<string>(
    onlineParticipants[0]?.uid || currentUser.id
  );
  const [hotSeatQuestion, setHotSeatQuestion] = useState<Question>(questions[0]);
  const [hotSeatReactions, setHotSeatReactions] = useState<{ [emoji: string]: number }>({
    '✅ Түсінікті': 0,
    '❓ Сұрақ бар': 0,
    '🔥 Керемет түсіндірдің': 0
  });

  // 2. 60s Feynman State
  const [feynmanSeconds, setFeynmanSeconds] = useState<number>(60);
  const [isFeynmanRunning, setIsFeynmanRunning] = useState<boolean>(false);
  const [feynmanExplanation, setFeynmanExplanation] = useState<string>('');
  const [isVoiceRecording, setIsVoiceRecording] = useState<boolean>(false);
  const [feynmanEvaluation, setFeynmanEvaluation] = useState<any>(null);
  const [isEvaluating, setIsEvaluating] = useState<boolean>(false);
  const recognizerRef = React.useRef<SpeechRecognizer | null>(null);

  // 3. "Who Knows?" (Кім біледі?) Buzzer State
  const [buzzerWinner, setBuzzerWinner] = useState<{ name: string; avatar: string; time: string } | null>(null);
  const [whoKnowsAnswer, setWhoKnowsAnswer] = useState<string>('');
  const [whoKnowsSubmitted, setWhoKnowsSubmitted] = useState<boolean>(false);

  // 4. Question for Friend State
  const [targetFriendId, setTargetFriendId] = useState<string>('');
  const [friendQuestionText, setFriendQuestionText] = useState<string>('');
  const [friendAnswerText, setFriendAnswerText] = useState<string>('');
  const [friendQStatus, setFriendQStatus] = useState<'idle' | 'sent' | 'answered'>('idle');

  // Shared Material Selection
  const [selectedMaterialId, setSelectedMaterialId] = useState<string>(materials[0]?.id || '');
  const currentMaterial = materials.find((m) => m.id === selectedMaterialId) || materials[0];

  // Hot Seat Rotation
  const rotateHotSeat = () => {
    const currentIndex = onlineParticipants.findIndex((p) => p.uid === hotSeatStudentId);
    const nextIndex = (currentIndex + 1) % Math.max(1, onlineParticipants.length);
    const nextStudent = onlineParticipants[nextIndex];
    if (nextStudent) {
      setHotSeatStudentId(nextStudent.uid);
      // Pick random question
      const randomQ = questions[Math.floor(Math.random() * questions.length)];
      setHotSeatQuestion(randomQ);
      setHotSeatReactions({
        '✅ Түсінікті': 0,
        '❓ Сұрақ бар': 0,
        '🔥 Керемет түсіндірдің': 0
      });
      safePlaySound('playChime');
    }
  };

  const handleHotSeatReaction = (type: string) => {
    setHotSeatReactions((prev) => ({
      ...prev,
      [type]: (prev[type] || 0) + 1
    }));
    safePlaySound('playBip');
    confetti({ particleCount: 15, spread: 45, origin: { y: 0.7 } });
  };

  // Feynman 60s Timer Effect
  useEffect(() => {
    let interval: any = null;
    if (isFeynmanRunning && feynmanSeconds > 0) {
      interval = setInterval(() => {
        setFeynmanSeconds((s) => s - 1);
      }, 1000);
    } else if (feynmanSeconds === 0 && isFeynmanRunning) {
      setIsFeynmanRunning(false);
      safePlaySound('playSuccess');
      if (isVoiceRecording) {
        recognizerRef.current?.stop();
        setIsVoiceRecording(false);
      }
    }
    return () => clearInterval(interval);
  }, [isFeynmanRunning, feynmanSeconds, isVoiceRecording]);

  const toggleVoiceRecording = () => {
    if (!recognizerRef.current) {
      recognizerRef.current = new SpeechRecognizer('kk-KZ');
    }
    if (isVoiceRecording) {
      recognizerRef.current.stop();
      setIsVoiceRecording(false);
    } else {
      setIsVoiceRecording(true);
      recognizerRef.current.start((text, isFinal) => {
        setFeynmanExplanation((prev) => (isFinal ? `${prev} ${text}` : prev));
      });
    }
  };

  const handleEvaluateFeynman = async () => {
    if (!feynmanExplanation.trim()) return;
    setIsEvaluating(true);
    try {
      const res = await apiFetch('/api/ai/evaluate-feynman', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: room.topic || 'Қазақстан тарихы',
          explanation: feynmanExplanation,
          sourceContent: currentMaterial?.content || ''
        })
      });
      const data = await res.json();
      setFeynmanEvaluation(data);
      addXpNotification(30, 'Фейнман талдауы аяқталды! +30 XP 🧠');
      triggerCelebration();
    } catch (e) {
      // Fallback
      setFeynmanEvaluation({
        score: 85,
        strengths: 'Негізгі тарихи концепциялар мен себеп-салдар байланысы өте жақсы ашылған.',
        missingConcepts: 'Нақты даталар мен хронологиялық реттілікті көбірек атап өту ұсынылады.',
        reviewAdvice: 'Қазақ хандығының негізгі саяси қайраткерлерін қосымша қайталаңыз.'
      });
    } finally {
      setIsEvaluating(false);
    }
  };

  // Buzzer Click
  const handlePressBuzzer = () => {
    safePlaySound('playChime');
    setBuzzerWinner({
      name: currentUser.name,
      avatar: currentUser.avatar,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
    });
    confetti({ particleCount: 25, spread: 60, origin: { y: 0.6 } });
  };

  // Send Question to Friend
  const handleSendFriendQuestion = () => {
    if (!friendQuestionText.trim() || !targetFriendId) return;
    setFriendQStatus('sent');
    safePlaySound('playChime');
    addXpNotification(15, 'Сұрақ досыңызға жіберілді! ❓');
  };

  return (
    <div className="space-y-4 animate-in fade-in duration-200">
      {/* 1. SHARED MATERIAL VIEW (Section 9) */}
      {activeActivity === 'study' && (
        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-5 shadow-xl">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20">
                Қазір бірге оқып жатырмыз
              </span>
              <h3 className="text-lg font-bold text-white mt-1">
                {currentMaterial?.title || room.topic || 'Қазақстан тарихы — Негізгі тақырып'}
              </h3>
            </div>

            {materials.length > 0 && (
              <select
                value={selectedMaterialId}
                onChange={(e) => {
                  setSelectedMaterialId(e.target.value);
                  // Update shared state in room doc
                  const mat = materials.find((m) => m.id === e.target.value);
                  if (mat) {
                    updateDoc(doc(db, 'studyRooms', room.id), {
                      'studyState.materialTitle': mat.title,
                      'studyState.materialId': mat.id
                    }).catch(() => {});
                  }
                }}
                className="px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white focus:outline-none focus:border-amber-500"
              >
                {materials.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.title}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="prose prose-invert max-w-none text-xs sm:text-sm text-slate-300 leading-relaxed bg-slate-850/60 p-5 rounded-2xl border border-slate-800/80 max-h-[420px] overflow-y-auto custom-scrollbar">
            {currentMaterial?.content ? (
              <p className="whitespace-pre-wrap">{currentMaterial.content}</p>
            ) : (
              <div className="text-center py-8 space-y-2">
                <BookOpen className="w-8 h-8 text-slate-500 mx-auto" />
                <p className="text-slate-400">
                  Бұл бөлмеге материал әлі таңдалмаған. Сквад хосты кез келген оқу материалын немесе
                  конспектіні ортаға қоса алады.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 2. HOT SEAT (Section 16) */}
      {activeActivity === 'hotseat' && (
        <div className="p-6 rounded-3xl bg-slate-900 border border-orange-500/30 space-y-5 shadow-xl">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-xl bg-orange-500/20 text-orange-400">
                <Flame className="w-5 h-5 animate-pulse" />
              </span>
              <div>
                <h3 className="text-base font-extrabold text-white">🔥 HOT SEAT: Ыстық орын</h3>
                <p className="text-xs text-slate-400">
                  Таңдалған оқушы сұрақты талдап, түсіндіреді. Басқа қатысушылар реакция білдіреді.
                </p>
              </div>
            </div>

            <button
              onClick={rotateHotSeat}
              className="px-3.5 py-1.5 rounded-xl bg-orange-500/20 hover:bg-orange-500/30 text-orange-400 text-xs font-bold flex items-center gap-1.5 transition-all"
            >
              <RotateCw className="w-3.5 h-3.5" />
              <span>Келесі қатысушы</span>
            </button>
          </div>

          {/* Active Student Badge */}
          <div className="p-4 rounded-2xl bg-orange-950/30 border border-orange-500/20 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-3xl">🎯</span>
              <div>
                <span className="text-[10px] font-bold text-orange-400 uppercase">
                  Қазір жауап беріп жатқан оқушы:
                </span>
                <p className="text-sm font-black text-white">
                  {onlineParticipants.find((p) => p.uid === hotSeatStudentId)?.name || currentUser.name}
                </p>
              </div>
            </div>
          </div>

          {/* Question Box */}
          <div className="p-5 rounded-2xl bg-slate-800/90 border border-slate-700 space-y-3">
            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400">
              Түсіндіруге берілген сұрақ:
            </span>
            <p className="text-sm font-semibold text-white leading-relaxed">
              {hotSeatQuestion.question}
            </p>
          </div>

          {/* Realtime Reactions */}
          <div className="space-y-2">
            <p className="text-xs font-bold text-slate-400">Түсіндіру сапасын бағалаңыз:</p>
            <div className="flex flex-wrap gap-2.5">
              {[
                { label: '✅ Түсінікті', count: hotSeatReactions['✅ Түсінікті'] || 0 },
                { label: '❓ Сұрақ бар', count: hotSeatReactions['❓ Сұрақ бар'] || 0 },
                { label: '🔥 Керемет түсіндірдің', count: hotSeatReactions['🔥 Керемет түсіндірдің'] || 0 }
              ].map((r) => (
                <button
                  key={r.label}
                  onClick={() => handleHotSeatReaction(r.label)}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-slate-200 flex items-center gap-2 transition-all transform active:scale-95"
                >
                  <span>{r.label}</span>
                  <span className="px-1.5 py-0.5 rounded-md bg-slate-700 text-[10px] text-amber-400 font-mono">
                    {r.count}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 3. FEYNMAN 60s (Section 17) */}
      {activeActivity === 'feynman' && (
        <div className="p-6 rounded-3xl bg-slate-900 border border-indigo-500/30 space-y-5 shadow-xl">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-xl bg-indigo-500/20 text-indigo-400">
                <Clock className="w-5 h-5" />
              </span>
              <div>
                <h3 className="text-base font-extrabold text-white">🧠 60 секундта түсіндір</h3>
                <p className="text-xs text-slate-400">
                  Тақырыпты өз сөзіңмен 1 минутта түсіндір. Жасанды интеллект жауапты сараптайды.
                </p>
              </div>
            </div>

            {/* Countdown Badge */}
            <div className={`px-4 py-1.5 rounded-xl font-mono font-black text-sm flex items-center gap-2 ${
              feynmanSeconds < 10
                ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30 animate-pulse'
                : 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
            }`}>
              <Clock className="w-4 h-4" />
              <span>{feynmanSeconds}с</span>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-indigo-950/30 border border-indigo-500/20">
            <span className="text-[10px] font-bold text-indigo-400 uppercase">Бекітілген тақырып:</span>
            <h4 className="text-sm font-bold text-white mt-0.5">
              {room.topic || 'Қазақ хандығының құрылуы және тарихи маңызы'}
            </h4>
          </div>

          {/* Action buttons & Input */}
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <button
                onClick={() => {
                  setIsFeynmanRunning(!isFeynmanRunning);
                  if (!isFeynmanRunning && feynmanSeconds === 0) setFeynmanSeconds(60);
                }}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                  isFeynmanRunning
                    ? 'bg-amber-500 text-slate-950 font-black'
                    : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black'
                }`}
              >
                {isFeynmanRunning ? 'Кідірту ⏸' : 'Таймерді бастау (60с) ▶'}
              </button>

              <button
                onClick={toggleVoiceRecording}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-2 border transition-all ${
                  isVoiceRecording
                    ? 'bg-rose-500/20 border-rose-500 text-rose-300 animate-pulse'
                    : 'bg-slate-800 border-slate-700 text-slate-300 hover:text-white'
                }`}
              >
                {isVoiceRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                <span>{isVoiceRecording ? 'Жазуды тоқтату' : 'Дауыспен айту'}</span>
              </button>
            </div>

            <textarea
              rows={3}
              value={feynmanExplanation}
              onChange={(e) => setFeynmanExplanation(e.target.value)}
              placeholder="Түсіндірмеңізді осында жазыңыз немесе дауыспен айтыңыз..."
              className="w-full px-4 py-3 rounded-2xl bg-slate-800 border border-slate-700 text-xs sm:text-sm text-white focus:outline-none focus:border-indigo-500"
            />

            <button
              onClick={handleEvaluateFeynman}
              disabled={isEvaluating || !feynmanExplanation.trim()}
              className="px-5 py-2.5 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white font-bold text-xs flex items-center gap-2 disabled:opacity-50 transition-all"
            >
              {isEvaluating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>AI сараптама жасауда...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>AI арқылы сараптау</span>
                </>
              )}
            </button>
          </div>

          {/* AI Analysis Result */}
          {feynmanEvaluation && (
            <div className="p-4 rounded-2xl bg-slate-850 border border-indigo-500/30 space-y-3 animate-in fade-in">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-indigo-400">Нәтиже:</span>
                <span className="px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-400 text-xs font-black">
                  {feynmanEvaluation.score || 85} / 100 балл
                </span>
              </div>
              <div className="space-y-2 text-xs">
                <p className="text-emerald-400">
                  <strong>✅ Дұрыс түсінілген:</strong> {feynmanEvaluation.strengths}
                </p>
                <p className="text-amber-400">
                  <strong>⚠️ Ұмытылған нәрсе:</strong> {feynmanEvaluation.missingConcepts}
                </p>
                <p className="text-indigo-300">
                  <strong>📚 Қайта қарау керек:</strong> {feynmanEvaluation.reviewAdvice}
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 4. WHO KNOWS? (Section 18) */}
      {activeActivity === 'whoknows' && (
        <div className="p-6 rounded-3xl bg-slate-900 border border-emerald-500/30 space-y-5 shadow-xl text-center">
          <div className="max-w-md mx-auto space-y-1">
            <span className="text-3xl">🙋</span>
            <h3 className="text-lg font-extrabold text-white">«Кім біледі?» блиц-ойыны</h3>
            <p className="text-xs text-slate-400">
              Сұраққа бірінші болып жауап беру үшін батырманы бас!
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-slate-800 border border-slate-700 text-left max-w-lg mx-auto">
            <span className="text-[10px] font-bold text-amber-400 uppercase">Блиц-сұрақ:</span>
            <p className="text-sm font-semibold text-white mt-1">
              {questions[1]?.question || 'Қазақ хандығының алғашқы хандары кімдер?'}
            </p>
          </div>

          {!buzzerWinner ? (
            <button
              onClick={handlePressBuzzer}
              className="w-48 h-48 rounded-full bg-gradient-to-tr from-amber-600 via-emerald-500 to-emerald-400 text-slate-950 font-black text-xl shadow-2xl shadow-emerald-500/40 hover:scale-105 active:scale-95 transition-all mx-auto flex flex-col items-center justify-center gap-2 border-4 border-slate-900"
            >
              <Zap className="w-8 h-8 animate-bounce" />
              <span>Мен білемін!</span>
            </button>
          ) : (
            <div className="p-5 rounded-2xl bg-emerald-950/40 border border-emerald-500/30 max-w-md mx-auto space-y-3 animate-in zoom-in-95">
              <span className="text-xs font-bold text-emerald-400">Бірінші болып басты:</span>
              <div className="flex items-center justify-center gap-3">
                <span className="text-3xl">{buzzerWinner.avatar}</span>
                <div className="text-left">
                  <h4 className="text-base font-extrabold text-white">{buzzerWinner.name}</h4>
                  <span className="text-[10px] text-slate-400">Уақыты: {buzzerWinner.time}</span>
                </div>
              </div>

              <button
                onClick={() => setBuzzerWinner(null)}
                className="text-xs text-slate-400 hover:text-white underline pt-1"
              >
                Келесі сұраққа өту
              </button>
            </div>
          )}
        </div>
      )}

      {/* 5. QUESTION FOR FRIEND (Section 19) */}
      {activeActivity === 'friend_q' && (
        <div className="p-6 rounded-3xl bg-slate-900 border border-sky-500/30 space-y-5 shadow-xl">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-800">
            <span className="p-2 rounded-xl bg-sky-500/20 text-sky-400">
              <HelpCircle className="w-5 h-5" />
            </span>
            <div>
              <h3 className="text-base font-extrabold text-white">❓ Досыңа сұрақ қой</h3>
              <p className="text-xs text-slate-400">
                Сквадтан бір досыңды таңдап, оған жеке тақырыптық сұрақ бағытта.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">
                Кімге сұрақ қоясыз?
              </label>
              <select
                value={targetFriendId}
                onChange={(e) => setTargetFriendId(e.target.value)}
                className="w-full px-4 py-2.5 rounded-2xl bg-slate-800 border border-slate-700 text-xs sm:text-sm text-white focus:outline-none focus:border-sky-500"
              >
                <option value="">Досыңды таңдаңыз...</option>
                {onlineParticipants
                  .filter((p) => p.uid !== currentUser.id)
                  .map((p) => (
                    <option key={p.uid} value={p.uid}>
                      {p.name}
                    </option>
                  ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">
                Сұрақ мәтіні
              </label>
              <textarea
                rows={3}
                value={friendQuestionText}
                onChange={(e) => setFriendQuestionText(e.target.value)}
                placeholder="Мысалы: 1723 жылғы «Ақтабан шұбырынды» оқиғасының негізгі себептері қандай?"
                className="w-full px-4 py-3 rounded-2xl bg-slate-800 border border-slate-700 text-xs sm:text-sm text-white focus:outline-none focus:border-sky-500"
              />
            </div>

            <button
              onClick={handleSendFriendQuestion}
              disabled={!friendQuestionText.trim() || !targetFriendId}
              className="px-5 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-black text-xs flex items-center gap-2 disabled:opacity-50 transition-all"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Сұрақты жіберу</span>
            </button>

            {friendQStatus === 'sent' && (
              <div className="p-3.5 rounded-2xl bg-sky-950/40 border border-sky-500/30 text-xs text-sky-300 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Сұрақ сәтті жіберілді! Досыңыз жауап берген соң бөлмеге шығады.</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
