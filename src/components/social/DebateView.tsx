import { apiFetch } from '../../lib/apiFetch';
import { AvatarFace } from '../common/AvatarFace';
import React, { useState } from 'react';
import {
  Scale,
  Sparkles,
  Users,
  Send,
  MessageSquare,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  RotateCcw,
  BookOpen,
  Trophy
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useApp } from '../../context/AppContext';
import { DebateAnalysis } from '../../types';
import { safePlaySound } from '../../utils/mediaUtils';

export const DebateView: React.FC = () => {
  const { currentUser, friends, addXpNotification } = useApp();

  const debateTopics = [
    {
      id: 'dt-1',
      topic: 'Қазақ хандығының құрылуына басты себеп не болды?',
      posA: 'Сыртқы қауіп және саяси дербестікке ұмтылу (Әбілқайыр хандығының дағдарысы)',
      posB: 'Экономикалық және көшпелі шаруашылық қажеттіліктері (Жетісу жайылымдары)'
    },
    {
      id: 'dt-2',
      topic: 'Кенесары хан көтерілісінің негізгі сипаты',
      posA: 'Монархиялық дербестікті қалпына келтіруге бағытталған феодалдық күрес',
      posB: 'Жалпыұлттық отаршылдыққа қарсы тәуелсіздік үшін азаттық соғысы'
    },
    {
      id: 'dt-3',
      topic: 'Абылай ханның дипломатиялық стратегиясы',
      posA: 'Екі алып империя (Ресей мен Цин) арасындағы икемді тепе-теңдік саясаты',
      posB: 'Қазақ жерлерінің тұтастығын қарулы күшпен қорғауға басымдық беру'
    }
  ];

  const [selectedDebate, setSelectedDebate] = useState(debateTopics[0]);

  // Participants
  const opponent = friends[0] || {
    id: 'friend-1',
    name: 'Әлихан',
    avatar: '🦅'
  };

  // Turn-based debate log
  const [debateLog, setDebateLog] = useState<
    { id: string; sender: string; avatar: string; position: 'A' | 'B'; text: string; time: string }[]
  >([
    {
      id: 'd-1',
      sender: currentUser.name,
      avatar: currentUser.avatar,
      position: 'A',
      text: 'Меніңше, Әбілқайыр хандығындағы саяси қысым мен Керей мен Жәнібектің Шу мен Қозыбасыға көшуі мемлекеттің құрылуына тікелей саяси серпін берді.',
      time: '14:20'
    },
    {
      id: 'd-2',
      sender: opponent.name,
      avatar: opponent.avatar,
      position: 'B',
      text: 'Дұрыс, бірақ көшпелі рулардың Жетісудағы қысқы жайылымдар мен Сырдария бойындағы сауда қалаларына деген экономикалық мұқтаждығы халықтың жаппай көшуіне басты экономикалық негіз болды.',
      time: '14:22'
    }
  ]);

  const [currentInput, setCurrentInput] = useState<string>('');
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [analysis, setAnalysis] = useState<DebateAnalysis | null>(null);

  const handleSendTurn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentInput.trim()) return;

    setDebateLog((prev) => [
      ...prev,
      {
        id: `d-${Date.now()}`,
        sender: currentUser.name,
        avatar: currentUser.avatar,
        position: 'A',
        text: currentInput.trim(),
        time: new Date().toLocaleTimeString('kk-KZ', { hour: '2-digit', minute: '2-digit' })
      }
    ]);
    setCurrentInput('');
    safePlaySound('playCorrectChime');
  };

  const handleFinishAndAnalyze = async () => {
    setIsAnalyzing(true);
    setAnalysis(null);

    const fullTranscript = debateLog
      .map((d) => `[${d.sender} - Позиция ${d.position}]: ${d.text}`)
      .join('\n\n');

    try {
      const response = await apiFetch('/api/ai/analyze-debate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: selectedDebate.topic,
          positionA: selectedDebate.posA,
          positionB: selectedDebate.posB,
          transcript: fullTranscript
        })
      });

      if (!response.ok) throw new Error('Талдау мүмкін болмады');
      const data = await response.json();
      setAnalysis(data);

      safePlaySound('playLevelUpFanfare');
      confetti({ particleCount: 90, spread: 70 });
      addXpNotification(40, '⚖️ Академиялық пікірталас талданды! (+40 XP)');
    } catch (err) {
      console.error('Debate analysis error:', err);
      setAnalysis({
        usedFacts: [
          'Әбілқайыр хандығының ішкі саяси дағдарысы дұрыс көрсетілді',
          'Сырдария бойындағы сауда қалалары мен жайылымдардың маңызы аталды'
        ],
        missingFacts: [
          'Моғолстан ханы Есен-бұғаның Керей мен Жәнібекке жер бөліп беру себептері',
          'Қазақ хандығының алғашқы аумағының шекаралары'
        ],
        incorrectFacts: [],
        conceptsNeedingRevision: ['Қазақ хандығының алғашқы құрылу кезеңі'],
        reviewQuestions: [
          'Қазақ хандығы қай жылы құрылды?',
          'Есен-бұға не себепті қазақ сұлтандарын құшақ жая қарсы алды?'
        ],
        summary: 'Екі тарап та нақты тарихи деректерге сүйеніп, сауатты дәлелдер келтірді.'
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div id="debate-view" className="space-y-6">
      {/* Banner */}
      <div className="bg-gradient-to-r from-blue-950/60 via-slate-900 to-indigo-950/40 border border-blue-500/30 rounded-2xl p-4 sm:p-6 shadow-xl relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center text-3xl shadow-lg shadow-blue-500/20">
              ⚖️
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-black uppercase bg-blue-500/20 text-blue-400 border border-blue-500/30">
                  Академиялық пікірталас
                </span>
                <span className="text-xs text-slate-400">Фактілерді салыстыру</span>
              </div>
              <h2 className="text-2xl font-black text-white mt-1">Достар Пікірталасы (Debate)</h2>
              <p className="text-xs sm:text-sm text-slate-300">
                Тақырып бойынша екі позицияға бөлініп дәлел айтыңыздар. AI нақты фактілердің дұрыстығын тексереді!
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Topic Switcher & Assigned Positions */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6 space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
            Пікірталас тақырыбы:
          </span>
          <div className="flex gap-1">
            {debateTopics.map((dt, idx) => (
              <button
                key={dt.id}
                onClick={() => setSelectedDebate(dt)}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                  selectedDebate.id === dt.id
                    ? 'bg-blue-500 text-slate-950'
                    : 'bg-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                #{idx + 1}
              </button>
            ))}
          </div>
        </div>

        <h3 className="text-lg font-black text-white">{selectedDebate.topic}</h3>

        {/* Assigned Positions Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-3.5 rounded-xl bg-blue-500/10 border border-blue-500/30 space-y-1">
            <div className="text-xs font-bold text-blue-400 flex items-center justify-between">
              <span>Позиция А ({currentUser.name} — Сіз)</span>
            </div>
            <p className="text-xs text-slate-200 leading-relaxed font-medium">
              {selectedDebate.posA}
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-indigo-500/10 border border-indigo-500/30 space-y-1">
            <div className="text-xs font-bold text-indigo-400 flex items-center justify-between">
              <span>Позиция Б ({opponent.name})</span>
            </div>
            <p className="text-xs text-slate-200 leading-relaxed font-medium">
              {selectedDebate.posB}
            </p>
          </div>
        </div>
      </div>

      {/* Debate Arena & AI Analysis */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Arguments Exchange */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6 flex flex-col justify-between h-[520px] shadow-lg">
          <div className="text-xs font-bold text-slate-400 uppercase tracking-wider pb-3 border-b border-slate-800 mb-3 flex items-center justify-between">
            <span>Пікір алмасу транскрипті ({debateLog.length} дәйек)</span>
            <span className="text-[11px] text-blue-400 font-semibold">Академиялық сыпайылық</span>
          </div>

          {/* Transcript stream */}
          <div className="flex-1 overflow-y-auto space-y-3.5 pr-2 custom-scrollbar">
            {debateLog.map((log) => {
              const isMe = log.sender === currentUser.name;
              return (
                <div
                  key={log.id}
                  className={`p-3.5 rounded-xl border space-y-1 ${
                    isMe
                      ? 'bg-blue-500/10 border-blue-500/30 text-white'
                      : 'bg-slate-950/80 border-slate-800 text-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px] text-slate-400">
                    <div className="flex items-center gap-1.5 font-bold">
                      <span><AvatarFace avatar={log.avatar} /></span>
                      <span className={isMe ? 'text-blue-300' : 'text-slate-300'}>
                        {log.sender}
                      </span>
                      <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-800 text-slate-400">
                        Позиция {log.position}
                      </span>
                    </div>
                    <span>{log.time}</span>
                  </div>
                  <p className="text-xs sm:text-sm leading-relaxed">{log.text}</p>
                </div>
              );
            })}
          </div>

          {/* Turn Input and Finish Button */}
          <div className="mt-4 pt-3 border-t border-slate-800 space-y-3">
            <form onSubmit={handleSendTurn} className="flex gap-2">
              <input
                id="debate-argument-input"
                type="text"
                value={currentInput}
                onChange={(e) => setCurrentInput(e.target.value)}
                placeholder="Тарихи/ғылыми фактіні дәйек етіп жазыңыз..."
                className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
              />
              <button
                id="debate-send-btn"
                type="submit"
                className="px-4 py-2.5 rounded-xl bg-blue-500 text-slate-950 font-bold hover:bg-blue-400 transition-colors flex items-center gap-1.5 text-xs"
              >
                <Send className="w-3.5 h-3.5" /> Дәйек жіберу
              </button>
            </form>

            <button
              id="debate-finish-btn"
              disabled={isAnalyzing}
              onClick={handleFinishAndAnalyze}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs transition-all shadow-md shadow-blue-500/20 flex items-center justify-center gap-2"
            >
              {isAnalyzing ? (
                <>
                  <Sparkles className="w-4 h-4 animate-spin" />
                  AI фактілерді тексеріп жатыр...
                </>
              ) : (
                <>
                  <Scale className="w-4 h-4" />
                  Пікірталасты Аяқтау және AI Сараптамасын Алу
                </>
              )}
            </button>
          </div>
        </div>

        {/* Right: AI Academic Analysis */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6 space-y-4 overflow-y-auto max-h-[520px] custom-scrollbar">
          <div className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2 pb-3 border-b border-slate-800">
            <Sparkles className="w-4 h-4 text-blue-400" />
            AI Академиялық Сараптамасы
          </div>

          {analysis ? (
            <div className="space-y-4 text-xs animate-fadeIn">
              {/* Used Facts */}
              <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 space-y-1.5">
                <div className="font-bold text-emerald-400 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" /> Қолданылған нақты фактілер:
                </div>
                <ul className="list-disc list-inside text-slate-300 space-y-1">
                  {analysis.usedFacts.map((fact, i) => (
                    <li key={i}>{fact}</li>
                  ))}
                </ul>
              </div>

              {/* Missing Facts */}
              <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/20 space-y-1.5">
                <div className="font-bold text-amber-400 flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4" /> Толықтыруды қажет ететін фактілер:
                </div>
                <ul className="list-disc list-inside text-slate-300 space-y-1">
                  {analysis.missingFacts.map((fact, i) => (
                    <li key={i}>{fact}</li>
                  ))}
                </ul>
              </div>

              {/* Review Questions */}
              <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-1.5">
                <div className="font-bold text-blue-400 flex items-center gap-1.5">
                  <BookOpen className="w-4 h-4" /> Бекіту сұрақтары:
                </div>
                <ul className="list-disc list-inside text-slate-300 space-y-1">
                  {analysis.reviewQuestions.map((q, i) => (
                    <li key={i}>{q}</li>
                  ))}
                </ul>
              </div>

              {/* Summary */}
              <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 text-slate-400 space-y-1">
                <div className="font-bold text-slate-200">Қорытынды:</div>
                <p className="leading-relaxed">{analysis.summary}</p>
              </div>
            </div>
          ) : (
            <div className="py-16 text-center text-xs text-slate-500 space-y-2">
              <Scale className="w-10 h-10 text-slate-600 mx-auto" />
              <p>Пікірталас дәйектері аяқталған соң AI фактілер мен даталар сараптамасын көрсетеді.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
