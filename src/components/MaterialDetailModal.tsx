import { apiFetch } from '../lib/apiFetch';
import React, { useState } from 'react';
import {
  X,
  BookOpen,
  Brain,
  Calendar,
  User,
  GitBranch,
  Layers,
  Star,
  ChevronLeft,
  ChevronRight,
  MessageSquare,
  Send,
  Loader2,
  Mic,
  MicOff,
  Sparkles,
  Lock,
  Users,
  CheckCircle2
} from 'lucide-react';
import { Material, Flashcard, FeynmanTask, Question } from '../types';
import { useApp } from '../context/AppContext';

interface MaterialDetailModalProps {
  material: Material | null;
  onClose: () => void;
  onOpenFeynman?: (task: FeynmanTask) => void;
}

export const MaterialDetailModal: React.FC<MaterialDetailModalProps> = ({
  material,
  onClose
}) => {
  const { addXpNotification, currentUser } = useApp();

  const [activeTab, setActiveTab] = useState<
    'content' | 'summary' | 'concepts' | 'dates' | 'figures' | 'relations' | 'flashcards' | 'questions' | 'feynman' | 'chat'
  >('content');

  // Flashcards state
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [isCardFlipped, setIsCardFlipped] = useState(false);

  // Chat "❓ Осы материал туралы сұра" state
  const [chatQuestion, setChatQuestion] = useState('');
  const [chatMessages, setChatMessages] = useState<{ sender: 'user' | 'ai'; text: string }[]>([
    {
      sender: 'ai',
      text: `Сәлем, ${currentUser.name}! Осы «${material?.title || 'материал'}» бойынша кез келген сұрағыңызды қойыңыз. Мен тек осы материалдың нақты деректеріне сүйеніп жауап беремін.`
    }
  ]);
  const [isChatLoading, setIsChatLoading] = useState(false);

  // Feynman state
  const [feynmanInput, setFeynmanInput] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [feynmanLoading, setFeynmanLoading] = useState(false);
  const [feynmanFeedback, setFeynmanFeedback] = useState<{
    score: number;
    strengths: string;
    missingConcepts: string;
    reviewAdvice: string;
    suggestedSection: string;
  } | null>(null);

  if (!material) return null;

  const pkg = material.studyPackage;

  // Ask AI about this material
  const handleSendChatQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatQuestion.trim() || isChatLoading) return;

    const userQ = chatQuestion.trim();
    setChatQuestion('');
    setChatMessages((prev) => [...prev, { sender: 'user', text: userQ }]);
    setIsChatLoading(true);

    try {
      const res = await apiFetch('/api/ai/chat-material', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          materialTitle: material.title,
          materialContent: material.content,
          question: userQ,
          chatHistory: chatMessages
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Сұраққа жауап алу мүмкін болмады.');
      }

      setChatMessages((prev) => [...prev, { sender: 'ai', text: data.answer }]);
      addXpNotification(10, 'Материал бойынша жауап алынды! +10 XP');
    } catch (err: any) {
      setChatMessages((prev) => [
        ...prev,
        {
          sender: 'ai',
          text: err.message || 'AI функцияларын пайдалану үшін Gemini API key қажет.'
        }
      ]);
    } finally {
      setIsChatLoading(false);
    }
  };

  // Feynman voice input
  const handleToggleVoice = () => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert('Браузеріңіз дауыспен енгізуді қолдамайды. Мәтінді пернетақтамен жазыңыз.');
      return;
    }

    if (isRecording) {
      setIsRecording(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = 'kk-KZ';
      recognition.continuous = true;
      recognition.interimResults = true;

      recognition.onstart = () => setIsRecording(true);
      recognition.onresult = (event: any) => {
        let transcript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        setFeynmanInput((prev) => (prev ? prev + ' ' + transcript : transcript));
      };
      recognition.onerror = () => setIsRecording(false);
      recognition.onend = () => setIsRecording(false);

      recognition.start();
    } catch (err) {
      setIsRecording(false);
    }
  };

  // Feynman submit
  const handleEvaluateFeynman = async () => {
    if (!feynmanInput.trim() || feynmanInput.length < 15) {
      alert('Түсіндірмеңізді толығырақ жазыңыз (кемінде 2-3 сөйлем).');
      return;
    }

    setFeynmanLoading(true);
    setFeynmanFeedback(null);

    try {
      const res = await apiFetch('/api/ai/evaluate-feynman', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: material.topic,
          materialSnippet: material.content.slice(0, 5000),
          userExplanation: feynmanInput
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Талдау қатесі.');
      }

      setFeynmanFeedback(data);
      addXpNotification(30, 'Фейнман түсіндірмесі талданды! +30 XP 🧠');
    } catch (err: any) {
      alert(err.message || 'Талдау қатесі.');
    } finally {
      setFeynmanLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 md:p-6 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
      <div
        id="material-detail-modal"
        className="relative w-full max-w-4xl bg-slate-900 border border-slate-700/80 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]"
      >
        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-slate-800 bg-slate-850/60 flex items-start justify-between gap-4 shrink-0">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-black uppercase px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                {material.subjectId === 'history' ? '🇰🇿 Қазақстан тарихы' : '🧮 Матсауаттылық'}
              </span>
              <span className="text-xs text-slate-400 font-semibold flex items-center gap-1">
                {material.visibility === 'group' ? (
                  <>
                    <Users className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Командаға</span>
                  </>
                ) : (
                  <>
                    <Lock className="w-3.5 h-3.5 text-amber-400" />
                    <span>Жеке</span>
                  </>
                )}
              </span>
            </div>
            <h2 className="text-lg sm:text-xl font-black text-white">{material.title}</h2>
            {material.sourceFileName && (
              <p className="text-xs text-amber-300 mt-1 flex items-center gap-1.5 font-medium">
                <span>📚 Дереккөз:</span>
                <span className="underline">{material.sourceFileName}</span>
                {material.chunksCount && (
                  <span className="text-slate-400">({material.chunksCount} бөлік)</span>
                )}
              </p>
            )}
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="px-5 sm:px-6 pt-3 border-b border-slate-800 flex items-center gap-2 overflow-x-auto text-xs font-semibold custom-scrollbar shrink-0">
          <button
            onClick={() => setActiveTab('content')}
            className={`px-3 py-2 rounded-xl transition-all whitespace-nowrap ${
              activeTab === 'content'
                ? 'bg-amber-500 text-slate-950 font-bold'
                : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            📄 Толық мәтін
          </button>

          {pkg && (
            <>
              <button
                onClick={() => setActiveTab('summary')}
                className={`px-3 py-2 rounded-xl transition-all whitespace-nowrap ${
                  activeTab === 'summary'
                    ? 'bg-amber-500 text-slate-950 font-bold'
                    : 'text-slate-300 hover:bg-slate-800'
                }`}
              >
                📖 Конспект
              </button>

              {pkg.keyConcepts?.length > 0 && (
                <button
                  onClick={() => setActiveTab('concepts')}
                  className={`px-3 py-2 rounded-xl transition-all whitespace-nowrap ${
                    activeTab === 'concepts'
                      ? 'bg-amber-500 text-slate-950 font-bold'
                      : 'text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  🧠 Ұғымдар ({pkg.keyConcepts.length})
                </button>
              )}

              {pkg.keyDates?.length > 0 && (
                <button
                  onClick={() => setActiveTab('dates')}
                  className={`px-3 py-2 rounded-xl transition-all whitespace-nowrap ${
                    activeTab === 'dates'
                      ? 'bg-amber-500 text-slate-950 font-bold'
                      : 'text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  📅 Даталар ({pkg.keyDates.length})
                </button>
              )}

              {pkg.keyFigures?.length > 0 && (
                <button
                  onClick={() => setActiveTab('figures')}
                  className={`px-3 py-2 rounded-xl transition-all whitespace-nowrap ${
                    activeTab === 'figures'
                      ? 'bg-amber-500 text-slate-950 font-bold'
                      : 'text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  👤 Тұлғалар ({pkg.keyFigures.length})
                </button>
              )}

              {pkg.flashcards?.length > 0 && (
                <button
                  onClick={() => setActiveTab('flashcards')}
                  className={`px-3 py-2 rounded-xl transition-all whitespace-nowrap ${
                    activeTab === 'flashcards'
                      ? 'bg-amber-500 text-slate-950 font-bold'
                      : 'text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  🧩 Флеш-карталар ({pkg.flashcards.length})
                </button>
              )}

              {pkg.questions?.length > 0 && (
                <button
                  onClick={() => setActiveTab('questions')}
                  className={`px-3 py-2 rounded-xl transition-all whitespace-nowrap ${
                    activeTab === 'questions'
                      ? 'bg-amber-500 text-slate-950 font-bold'
                      : 'text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  ❓ Сұрақтар ({pkg.questions.length})
                </button>
              )}
            </>
          )}

          <button
            onClick={() => setActiveTab('feynman')}
            className={`px-3 py-2 rounded-xl transition-all whitespace-nowrap ${
              activeTab === 'feynman'
                ? 'bg-amber-500 text-slate-950 font-bold'
                : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            🧠 Фейнман
          </button>

          <button
            id="chat-about-material-tab"
            onClick={() => setActiveTab('chat')}
            className={`px-3 py-2 rounded-xl transition-all whitespace-nowrap flex items-center gap-1.5 ${
              activeTab === 'chat'
                ? 'bg-sky-500 text-slate-950 font-bold'
                : 'text-sky-400 hover:bg-sky-500/10'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>❓ Осы материал туралы сұра</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 custom-scrollbar space-y-4">
          {/* TAB 1: FULL CONTENT */}
          {activeTab === 'content' && (
            <div className="p-5 rounded-2xl bg-slate-800/60 border border-slate-700/60">
              <pre className="text-xs sm:text-sm text-slate-200 whitespace-pre-wrap font-sans leading-relaxed">
                {material.content}
              </pre>
            </div>
          )}

          {/* TAB 2: SUMMARY */}
          {activeTab === 'summary' && pkg && (
            <div className="p-5 rounded-2xl bg-slate-800/60 border border-slate-700/60 space-y-3">
              <h4 className="text-xs font-bold text-amber-400 uppercase tracking-wider">
                Қысқаша конспект
              </h4>
              <p className="text-sm text-slate-200 leading-relaxed whitespace-pre-line">
                {pkg.summary}
              </p>
            </div>
          )}

          {/* TAB 3: CONCEPTS */}
          {activeTab === 'concepts' && pkg && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {pkg.keyConcepts.map((c, i) => (
                <div
                  key={i}
                  className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700/60 space-y-1"
                >
                  <p className="text-xs font-bold text-amber-400">{c.term}</p>
                  <p className="text-xs text-slate-300 leading-relaxed">{c.definition}</p>
                </div>
              ))}
            </div>
          )}

          {/* TAB 4: DATES */}
          {activeTab === 'dates' && pkg && (
            <div className="space-y-2.5">
              {pkg.keyDates.map((d, i) => (
                <div
                  key={i}
                  className="p-3.5 rounded-2xl bg-slate-800/60 border border-slate-700/60 flex items-start gap-3"
                >
                  <div className="px-3 py-1 rounded-xl bg-amber-500/20 text-amber-300 font-mono font-bold text-xs shrink-0 border border-amber-500/30">
                    {d.date}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white">{d.event}</p>
                    <p className="text-xs text-slate-400 mt-0.5">{d.significance}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* TAB 5: FIGURES */}
          {activeTab === 'figures' && pkg && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {pkg.keyFigures.map((f, i) => (
                <div
                  key={i}
                  className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700/60 space-y-1.5"
                >
                  <p className="text-sm font-bold text-white">{f.name}</p>
                  <p className="text-xs font-semibold text-amber-400">{f.role}</p>
                  <p className="text-xs text-slate-300 leading-relaxed">{f.achievements}</p>
                </div>
              ))}
            </div>
          )}

          {/* TAB 6: FLASHCARDS */}
          {activeTab === 'flashcards' && pkg && pkg.flashcards.length > 0 && (
            <div className="max-w-xl mx-auto space-y-4">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>
                  Карточка: {currentCardIndex + 1} / {pkg.flashcards.length}
                </span>
                <span className="text-amber-400 font-medium">Аудару үшін картаға шертіңіз</span>
              </div>

              <div
                onClick={() => setIsCardFlipped(!isCardFlipped)}
                className="min-h-[220px] p-8 rounded-3xl bg-gradient-to-br from-slate-800 to-slate-900 border-2 border-amber-500/30 shadow-2xl flex flex-col items-center justify-center text-center cursor-pointer transition-all hover:border-amber-400 select-none group"
              >
                <span className="text-[10px] uppercase tracking-wider font-extrabold px-2.5 py-0.5 rounded-full bg-slate-950 text-slate-400 mb-4">
                  {isCardFlipped ? 'Артқы жағы (Жауабы)' : 'Алдыңғы жағы (Сұрақ/Ұғым)'}
                </span>

                <p className="text-base sm:text-lg font-bold text-white leading-relaxed">
                  {isCardFlipped
                    ? pkg.flashcards[currentCardIndex].back
                    : pkg.flashcards[currentCardIndex].front}
                </p>

                <span className="text-[11px] text-slate-400 mt-6 group-hover:text-amber-300 transition-colors">
                  🔄 Аудару үшін шертіңіз
                </span>
              </div>

              <div className="flex items-center justify-between">
                <button
                  type="button"
                  disabled={currentCardIndex === 0}
                  onClick={() => {
                    setIsCardFlipped(false);
                    setCurrentCardIndex((prev) => Math.max(0, prev - 1));
                  }}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 disabled:opacity-40 text-xs font-bold flex items-center gap-1.5"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Алдыңғысы
                </button>

                <button
                  type="button"
                  disabled={currentCardIndex === pkg.flashcards.length - 1}
                  onClick={() => {
                    setIsCardFlipped(false);
                    setCurrentCardIndex((prev) => Math.min(pkg.flashcards.length - 1, prev + 1));
                  }}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 disabled:opacity-40 text-xs font-bold flex items-center gap-1.5"
                >
                  Келесісі
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* TAB 7: QUESTIONS */}
          {activeTab === 'questions' && pkg && (
            <div className="space-y-3">
              {pkg.questions.map((q, idx) => (
                <div
                  key={q.id || idx}
                  className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700/60 space-y-2"
                >
                  <p className="text-sm font-bold text-white">
                    {idx + 1}. {q.question}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    {q.options.map((opt) => (
                      <div
                        key={opt.id}
                        className={`p-2 rounded-xl border ${
                          opt.id === q.correctAnswerId
                            ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300 font-bold'
                            : 'bg-slate-900/60 border-slate-750 text-slate-300'
                        }`}
                      >
                        {opt.id}) {opt.text}
                      </div>
                    ))}
                  </div>
                  <p className="text-xs text-amber-300/90 pt-1">💡 {q.explanation}</p>
                </div>
              ))}
            </div>
          )}

          {/* TAB 8: FEYNMAN EXPLANATION */}
          {activeTab === 'feynman' && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-300">
                <p className="font-bold text-amber-200">Фейнман әдісі — терең бекіту</p>
                <p className="mt-1 text-slate-300">
                  «{material.topic}» тақырыбын өз сөзіңізбен түсіндіріңіз. Пернетақта арқылы жазыңыз немесе дауыспен сөйлеңіз.
                </p>
              </div>

              <div className="relative">
                <textarea
                  value={feynmanInput}
                  onChange={(e) => setFeynmanInput(e.target.value)}
                  placeholder="Осы материалдың мәнін, негізгі себеп-салдарын қарапайым мысалдармен баяндаңыз..."
                  rows={5}
                  className="w-full rounded-2xl bg-slate-800/60 border border-slate-700 p-4 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400 custom-scrollbar"
                />

                <div className="absolute bottom-4 right-4 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleToggleVoice}
                    className={`p-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                      isRecording
                        ? 'bg-rose-500 text-white animate-pulse'
                        : 'bg-slate-800 text-slate-300 hover:text-white border border-slate-700'
                    }`}
                  >
                    {isRecording ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                    <span>{isRecording ? 'Жазылуда...' : 'Дауыспен'}</span>
                  </button>

                  <button
                    type="button"
                    disabled={feynmanLoading}
                    onClick={handleEvaluateFeynman}
                    className="px-4 py-2 rounded-xl text-xs font-bold bg-amber-500 text-slate-950 hover:bg-amber-400 disabled:opacity-50 flex items-center gap-1.5"
                  >
                    {feynmanLoading ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Send className="w-3.5 h-3.5" />
                    )}
                    <span>AI бағалау</span>
                  </button>
                </div>
              </div>

              {feynmanFeedback && (
                <div className="p-4 rounded-2xl bg-slate-900 border border-slate-700 space-y-2.5 text-xs">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                    <span className="font-bold text-white">Түсіну дәрежесі</span>
                    <span className="text-base font-black text-amber-400 font-mono">
                      {feynmanFeedback.score}%
                    </span>
                  </div>
                  <div className="text-emerald-300">
                    <span className="font-bold">✅ Дұрыс:</span> {feynmanFeedback.strengths}
                  </div>
                  <div className="text-amber-300">
                    <span className="font-bold">⚠️ Ұмытылған:</span> {feynmanFeedback.missingConcepts}
                  </div>
                  <div className="text-sky-300">
                    <span className="font-bold">❓ Кеңес:</span> {feynmanFeedback.reviewAdvice}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 9: AI CHAT ABOUT MATERIAL ("❓ Осы материал туралы сұра") */}
          {activeTab === 'chat' && (
            <div className="flex flex-col h-[420px] space-y-3">
              <div className="flex-1 overflow-y-auto space-y-3 p-3 rounded-2xl bg-slate-950/60 border border-slate-800 custom-scrollbar">
                {chatMessages.map((msg, i) => (
                  <div
                    key={i}
                    className={`flex items-start gap-2.5 ${
                      msg.sender === 'user' ? 'justify-end' : 'justify-start'
                    }`}
                  >
                    {msg.sender === 'ai' && (
                      <div className="w-7 h-7 rounded-xl bg-sky-500/20 text-sky-400 flex items-center justify-center font-bold text-xs shrink-0">
                        <Sparkles className="w-4 h-4" />
                      </div>
                    )}
                    <div
                      className={`p-3 rounded-2xl max-w-[80%] text-xs leading-relaxed ${
                        msg.sender === 'user'
                          ? 'bg-amber-500 text-slate-950 font-semibold'
                          : 'bg-slate-800 text-slate-200 border border-slate-700'
                      }`}
                    >
                      {msg.text}
                    </div>
                  </div>
                ))}
                {isChatLoading && (
                  <div className="flex items-center gap-2 text-xs text-sky-400 p-2">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Материал талданып, жауап дайындалуда...</span>
                  </div>
                )}
              </div>

              <form onSubmit={handleSendChatQuestion} className="flex gap-2">
                <input
                  id="material-chat-input"
                  type="text"
                  value={chatQuestion}
                  onChange={(e) => setChatQuestion(e.target.value)}
                  placeholder="Осы материал бойынша сұрақ қойыңыз..."
                  className="flex-1 rounded-xl bg-slate-800/80 border border-slate-700 px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-400"
                />
                <button
                  type="submit"
                  disabled={!chatQuestion.trim() || isChatLoading}
                  className="px-4 py-2.5 rounded-xl bg-sky-500 text-slate-950 font-bold text-xs disabled:opacity-40 hover:bg-sky-400 transition-colors flex items-center gap-1"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Жіберу</span>
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
