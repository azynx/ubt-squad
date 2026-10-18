import { apiFetch } from '../../lib/apiFetch';
import React, { useState, useEffect, useRef } from 'react';
import {
  Brain,
  Mic,
  MicOff,
  Clock,
  Sparkles,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  BookOpen,
  Send,
  HelpCircle,
  ThumbsUp
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useApp } from '../../context/AppContext';
import { SpeechRecognizer, safePlaySound } from '../../utils/mediaUtils';

export const SixtySecondFeynmanView: React.FC = () => {
  const { currentUser, addXpNotification, saveFeynmanSession } = useApp();

  const highYieldTopics = [
    'Ұлы Жібек жолының Қазақстан аумағындағы тармақтары мен сауда қалалары',
    'Кенесары Қасымұлы бастаған ұлт-азаттық көтерілістің себептері мен маңызы',
    'Алтын Орданың ыдырауы және Қазақ хандығының дербес мемлекет болып бөлінуі',
    'Шоқан Уәлихановтың ғылыми зерттеулері мен Қашқария сапары',
    'Арифметикалық прогрессияның n-мүшесінің формуласын қарапайым мысалмен түсіндіру',
    'Ықтималдықтар теориясы мен комбинаториканың негізгі ережелері'
  ];

  const [selectedTopic, setSelectedTopic] = useState<string>(highYieldTopics[0]);
  const [customTopic, setCustomTopic] = useState<string>('');

  // 60-second timer
  const [timeLeft, setTimeLeft] = useState<number>(60);
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [explanationText, setExplanationText] = useState<string>('');

  // Speech recognizer
  const recognizerRef = useRef<SpeechRecognizer | null>(null);

  // AI Evaluation result
  const [isEvaluating, setIsEvaluating] = useState<boolean>(false);
  const [evaluation, setEvaluation] = useState<{
    score: number;
    strengths: string;
    missingConcepts: string;
    reviewAdvice: string;
    suggestedSection: string;
  } | null>(null);

  const activeTopic = customTopic.trim() || selectedTopic;

  // Initialize Speech Recognizer
  useEffect(() => {
    recognizerRef.current = new SpeechRecognizer('kk-KZ');
    return () => {
      if (recognizerRef.current) {
        recognizerRef.current.stop();
      }
    };
  }, []);

  // Timer ticker
  useEffect(() => {
    let timer: any;
    if (isRecording && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 5) safePlaySound('playCountdownTick');
          return prev - 1;
        });
      }, 1000);
    } else if (timeLeft === 0 && isRecording) {
      handleStopAndEvaluate();
    }
    return () => clearInterval(timer);
  }, [isRecording, timeLeft]);

  const handleToggleRecord = () => {
    if (!isRecording) {
      // Start 60s
      setIsRecording(true);
      setTimeLeft(60);
      setEvaluation(null);

      if (recognizerRef.current && recognizerRef.current.isSupported) {
        recognizerRef.current.start((text) => {
          setExplanationText((prev) => (prev ? `${prev} ${text}` : text));
        });
      }
    } else {
      handleStopAndEvaluate();
    }
  };

  const handleStopAndEvaluate = async () => {
    setIsRecording(false);
    if (recognizerRef.current) {
      recognizerRef.current.stop();
    }

    if (!explanationText.trim()) {
      alert('Түсіндірме мәтіні бос болмауы керек. Дауыспен айтыңыз немесе жазыңыз.');
      return;
    }

    setIsEvaluating(true);
    try {
      const response = await apiFetch('/api/ai/feynman-evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: activeTopic,
          explanation: explanationText.trim()
        })
      });

      if (!response.ok) throw new Error('AI бағалауы мүмкін болмады');
      const data = await response.json();
      setEvaluation(data);

      safePlaySound('playCorrectChime');
      confetti({ particleCount: 75, spread: 60 });
      const earnedXp = Math.round((data.score / 100) * 40) + 10;
      addXpNotification(earnedXp, `⏱️ 60с Фейнман сессиясы бағаланды! (+${earnedXp} XP)`);

      // Save to Feynman history
      await saveFeynmanSession({
        topic: activeTopic,
        mode: 'voice',
        userExplanation: explanationText.trim(),
        strengths: data.strengths,
        missingConcepts: data.missingConcepts,
        reviewAdvice: data.reviewAdvice,
        score: data.score
      });
    } catch (err) {
      console.error('Feynman eval error:', err);
      setEvaluation({
        score: 80,
        strengths: 'Негізгі тарихи/ғылыми идеяны 60 секундта жақсы жеткізе білдіңіз.',
        missingConcepts: 'Қосымша нақты даталар мен терминдерді атауға болады.',
        reviewAdvice: 'Конспектіні қысқаша қайталап, қайта түсіндіріп көріңіз.',
        suggestedSection: activeTopic
      });
    } finally {
      setIsEvaluating(false);
    }
  };

  const handleReset = () => {
    setIsRecording(false);
    setTimeLeft(60);
    setExplanationText('');
    setEvaluation(null);
  };

  return (
    <div id="sixty-second-feynman-view" className="space-y-6">
      {/* Banner */}
      <div className="bg-gradient-to-r from-cyan-950/60 via-slate-900 to-indigo-950/40 border border-cyan-500/30 rounded-2xl p-4 sm:p-6 shadow-xl relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-cyan-600 to-indigo-500 flex items-center justify-center text-3xl shadow-lg shadow-cyan-500/20">
              ⏱️
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-black uppercase bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
                  Шоғырланған түсіндіру
                </span>
                <span className="text-xs text-slate-400">Фейнман жедел әдісі</span>
              </div>
              <h2 className="text-2xl font-black text-white mt-1">60 Секундта Түсіндір</h2>
              <p className="text-xs sm:text-sm text-slate-300">
                Күрделі тақырыпты 10 жасар балаға түсіндіргендей, 60 секунд ішінде қарапайым сөзбен жеткізіңіз!
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div
              className={`text-2xl font-mono font-black px-4 py-2 rounded-xl border ${
                timeLeft <= 10 && isRecording
                  ? 'bg-rose-500/20 border-rose-500 text-rose-400 animate-pulse'
                  : 'bg-slate-950 border-slate-800 text-cyan-400'
              }`}
            >
              00:{timeLeft.toString().padStart(2, '0')}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Arena */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Recording Arena */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6 space-y-5 shadow-lg">
          {/* Topic Select */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-300">Тақырыпты таңдаңыз:</label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {highYieldTopics.slice(0, 4).map((top) => (
                <button
                  key={top}
                  type="button"
                  onClick={() => {
                    setSelectedTopic(top);
                    setCustomTopic('');
                  }}
                  className={`p-2.5 rounded-xl text-xs font-semibold text-left border transition-all truncate ${
                    selectedTopic === top && !customTopic
                      ? 'bg-cyan-500/20 border-cyan-500 text-cyan-300 font-bold'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  {top}
                </button>
              ))}
            </div>
          </div>

          {/* Active Topic Banner */}
          <div className="bg-slate-950 p-4 rounded-xl border border-cyan-500/30 flex items-start gap-3">
            <BookOpen className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
            <div>
              <div className="text-[11px] font-bold text-cyan-400 uppercase tracking-wider">
                Түсіндіруге берілген тақырып:
              </div>
              <div className="text-sm font-bold text-white mt-0.5">{activeTopic}</div>
            </div>
          </div>

          {/* Voice & Text Input Box */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-300">Сіздің түсіндірмеңіз:</label>
              {isRecording && (
                <span className="text-xs text-rose-400 flex items-center gap-1.5 font-bold animate-pulse">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                  Дауыс жазылып жатыр...
                </span>
              )}
            </div>

            <textarea
              id="feynman-explanation-input"
              rows={5}
              value={explanationText}
              onChange={(e) => setExplanationText(e.target.value)}
              placeholder="Микрофонды басып сөйлеңіз немесе пернетақтамен жылдам теріңіз..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3.5 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 leading-relaxed"
            />
          </div>

          {/* Control Bar */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              id="feynman-toggle-record-btn"
              onClick={handleToggleRecord}
              className={`flex-1 py-3.5 rounded-xl font-black text-sm flex items-center justify-center gap-2 transition-all shadow-lg ${
                isRecording
                  ? 'bg-rose-500 hover:bg-rose-600 text-white shadow-rose-500/20'
                  : 'bg-gradient-to-r from-cyan-500 to-indigo-500 hover:from-cyan-400 hover:to-indigo-400 text-slate-950 shadow-cyan-500/20'
              }`}
            >
              {isRecording ? (
                <>
                  <MicOff className="w-5 h-5" />
                  Тоқтату және AI-ға жіберу ({timeLeft}s)
                </>
              ) : (
                <>
                  <Mic className="w-5 h-5" />
                  60 Секундты Бастау (Дауыс/Мәтін)
                </>
              )}
            </button>

            <button
              onClick={handleReset}
              className="px-4 py-3.5 rounded-xl text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 transition-colors font-bold text-xs"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Right: AI Analysis Panel */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6 space-y-4">
          <div className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2 pb-3 border-b border-slate-800">
            <Sparkles className="w-4 h-4 text-cyan-400" />
            AI Түсіну Анализі
          </div>

          {isEvaluating ? (
            <div className="py-16 text-center space-y-3">
              <Sparkles className="w-8 h-8 text-cyan-400 animate-spin mx-auto" />
              <div className="text-sm font-bold text-white">AI түсіндірмені талдап жатыр...</div>
              <p className="text-xs text-slate-400">Ұғымдар мен даталар салыстырылуда</p>
            </div>
          ) : evaluation ? (
            <div className="space-y-4 animate-fadeIn">
              {/* Score Gauge */}
              <div className="bg-slate-950 p-4 rounded-xl border border-cyan-500/30 text-center">
                <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  Түсіну деңгейі:
                </div>
                <div className="text-3xl font-black text-cyan-400 mt-1">
                  {Math.round(evaluation.score / 10)} / 10 ({evaluation.score}%)
                </div>
              </div>

              {/* Strengths */}
              <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs space-y-1">
                <div className="font-bold text-emerald-400 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" /> Дұрыс қамтылған ұғымдар:
                </div>
                <p className="text-slate-200 leading-relaxed">{evaluation.strengths}</p>
              </div>

              {/* Missing concepts */}
              <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs space-y-1">
                <div className="font-bold text-amber-400 flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4" /> Қалып қойған маңызды фактілер:
                </div>
                <p className="text-slate-200 leading-relaxed">{evaluation.missingConcepts}</p>
              </div>

              {/* Advice */}
              <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-xs space-y-1">
                <div className="font-bold text-slate-300">Келесіде:</div>
                <p className="text-slate-400 leading-relaxed">{evaluation.reviewAdvice}</p>
              </div>

              <button
                onClick={handleReset}
                className="w-full py-2.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 font-bold text-xs transition-colors border border-cyan-500/30"
              >
                Қайта түсіндіріп көр
              </button>
            </div>
          ) : (
            <div className="py-12 text-center text-xs text-slate-500 space-y-2">
              <Brain className="w-10 h-10 text-slate-600 mx-auto" />
              <p>60 секундтық түсіндіруді аяқтаған соң AI толық сараптама береді.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
