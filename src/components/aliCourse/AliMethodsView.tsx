import React, { useState, useEffect } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Sparkles,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  Layers,
  ChevronRight,
  Flame,
  BrainCircuit,
  FileText,
  Volume2
} from 'lucide-react';
import { studyMethods } from '../../data/aliCourse/methodsData';
import { StudyMethod } from '../../data/aliCourse/types';

export const AliMethodsView: React.FC = () => {
  const [selectedMethod, setSelectedMethod] = useState<StudyMethod>(studyMethods[0]);
  const [activeCategory, setActiveCategory] = useState<string>('all');

  // Pomodoro timer state
  const [pomodoroSeconds, setPomodoroSeconds] = useState(25 * 60);
  const [pomodoroIsRunning, setPomodoroIsRunning] = useState(false);
  const [pomodoroMode, setPomodoroMode] = useState<'work' | 'break'>('work');

  // Blurting notepad state
  const [blurtingText, setBlurtingText] = useState('');
  const [blurtingSeconds, setBlurtingSeconds] = useState(120);
  const [blurtingIsRunning, setBlurtingIsRunning] = useState(false);

  // Cornell notes state
  const [cornellCues, setCornellCues] = useState('');
  const [cornellNotes, setCornellNotes] = useState('');
  const [cornellSummary, setCornellSummary] = useState('');

  // Spaced repetition calculator state
  const [baseDate, setBaseDate] = useState(new Date().toISOString().split('T')[0]);

  // Pomodoro effect
  useEffect(() => {
    let interval: any = null;
    if (pomodoroIsRunning && pomodoroSeconds > 0) {
      interval = setInterval(() => {
        setPomodoroSeconds((prev) => prev - 1);
      }, 1000);
    } else if (pomodoroSeconds === 0) {
      // Play soft beep sound
      try {
        const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
        const osc = audioCtx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(587.33, audioCtx.currentTime); // D5
        osc.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.5);
      } catch (_) {}

      if (pomodoroMode === 'work') {
        setPomodoroMode('break');
        setPomodoroSeconds(5 * 60);
      } else {
        setPomodoroMode('work');
        setPomodoroSeconds(25 * 60);
      }
      setPomodoroIsRunning(false);
    }
    return () => clearInterval(interval);
  }, [pomodoroIsRunning, pomodoroSeconds, pomodoroMode]);

  // Blurting timer effect
  useEffect(() => {
    let interval: any = null;
    if (blurtingIsRunning && blurtingSeconds > 0) {
      interval = setInterval(() => {
        setBlurtingSeconds((prev) => prev - 1);
      }, 1000);
    } else if (blurtingSeconds === 0) {
      setBlurtingIsRunning(false);
    }
    return () => clearInterval(interval);
  }, [blurtingIsRunning, blurtingSeconds]);

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const getSpacedDates = (base: string) => {
    const d = new Date(base);
    const intervals = [1, 3, 7, 14, 30];
    return intervals.map((days) => {
      const target = new Date(d);
      target.setDate(target.getDate() + days);
      return {
        day: days,
        date: target.toLocaleDateString('kk-KZ', { month: 'short', day: 'numeric', weekday: 'short' }),
        title: days === 1 ? '1-күн: Тұңғыш қайталау' : days === 3 ? '3-күн: Бекіту' : days === 7 ? '7-күн: Апталық қорытынды' : days === 14 ? '14-күн: Орта мерзімді жады' : '30-күн: Тұрақты жады'
      };
    });
  };

  const filteredMethods = activeCategory === 'all'
    ? studyMethods
    : studyMethods.filter((m) => m.category === activeCategory);

  return (
    <div className="max-w-6xl mx-auto py-4 px-2 sm:px-4">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 mb-8">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 text-xs font-bold uppercase mb-3">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Алидың әдістемелік қоры</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-extrabold text-white mb-2">
          Әлемдік 15 Ғылыми Оқу Әдісі
        </h1>
        <p className="text-slate-300 text-sm sm:text-base max-w-3xl leading-relaxed">
          Тек оқулықты қайта-қайта көзбен оқу — уақыт құрту. Гарвард, Оксфорд, Фейнман және когнитивті психология дәлелдеген осы 15 әдісті қолданып, ҰБТ-дан максималды балл жинаңыз!
        </p>

        {/* Category Filters */}
        <div className="flex flex-wrap gap-2 mt-6">
          {[
            { id: 'all', label: 'Барлық 15 әдіс' },
            { id: 'university', label: '🏛️ Университеттік (Гарвард/Оксфорд)' },
            { id: 'cognitive', label: '🧠 Когнитивті (Фейнман/Recall)' },
            { id: 'productivity', label: '⏱️ Өнімділік (Помодоро/ГаоКао)' },
            { id: 'memory', label: '📈 Жады (Интервал/Блертинг)' }
          ].map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                activeCategory === cat.id
                  ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                  : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Layout: Method List on Left, Active Method Detail & Interactive Tool on Right */}
      <div className="grid lg:grid-cols-12 gap-6">
        {/* Left column: Method cards list */}
        <div className="lg:col-span-5 space-y-2.5 max-h-[750px] overflow-y-auto pr-1">
          {filteredMethods.map((method) => {
            const isSelected = selectedMethod.id === method.id;
            return (
              <button
                key={method.id}
                onClick={() => setSelectedMethod(method)}
                className={`w-full text-left p-4 rounded-2xl border transition-all flex items-start justify-between group ${
                  isSelected
                    ? 'bg-slate-800 border-amber-400/80 shadow-lg shadow-amber-500/10'
                    : 'bg-slate-900/70 border-slate-800/80 hover:bg-slate-850 hover:border-slate-700'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className="text-2xl p-2 rounded-xl bg-slate-950/60 border border-slate-800 shrink-0">
                    {method.icon}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-slate-700 text-amber-300">
                        {method.badge}
                      </span>
                    </div>
                    <div className="font-bold text-sm text-white group-hover:text-amber-300 transition-colors">
                      {method.title}
                    </div>
                    <div className="text-xs text-slate-400 line-clamp-1">
                      {method.subtitle}
                    </div>
                  </div>
                </div>

                <ChevronRight
                  className={`w-5 h-5 shrink-0 mt-2 transition-transform ${
                    isSelected ? 'text-amber-400 translate-x-1' : 'text-slate-600 group-hover:text-slate-400'
                  }`}
                />
              </button>
            );
          })}
        </div>

        {/* Right column: Interactive Method Detail & Tool */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8">
            <div className="flex items-center gap-3 mb-4">
              <span className="text-3xl">{selectedMethod.icon}</span>
              <div>
                <span className="text-xs font-bold text-amber-400 uppercase tracking-wider">
                  {selectedMethod.badge} • {selectedMethod.subtitle}
                </span>
                <h2 className="text-xl sm:text-2xl font-extrabold text-white">
                  {selectedMethod.title}
                </h2>
              </div>
            </div>

            <div className="bg-slate-950/60 border border-slate-800/80 rounded-2xl p-4 mb-5 text-sm text-slate-200 leading-relaxed">
              <span className="font-bold text-amber-300 block mb-1">Әдістің мәні:</span>
              {selectedMethod.description}
            </div>

            <div className="bg-amber-500/10 border border-amber-500/25 rounded-2xl p-4 mb-6 text-sm text-amber-200 leading-relaxed">
              <span className="font-bold text-amber-400 block mb-1">💡 «Али курсында» қалай қолдану керек:</span>
              {selectedMethod.howToUseInAliCourse}
            </div>

            {/* Interactive Tool Widget depending on toolType */}
            <div className="border-t border-slate-800 pt-6">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4 flex items-center gap-2">
                <BrainCircuit className="w-4 h-4 text-amber-400" />
                <span>Интерактивті тренажер / Құрал:</span>
              </h3>

              {/* 1. Pomodoro Timer Widget */}
              {(selectedMethod.toolType === 'pomodoro' || selectedMethod.id === 'chinese_deep_focus') && (
                <div className="bg-slate-950 rounded-2xl p-6 border border-slate-800 text-center">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold mb-4 bg-slate-900 text-slate-300 border border-slate-700">
                    <Clock className="w-3.5 h-3.5 text-amber-400" />
                    <span>{pomodoroMode === 'work' ? '🔥 Оқу фокусы (25 мин)' : '☕ Тынығу үзілісі (5 мин)'}</span>
                  </div>

                  <div className="text-5xl sm:text-6xl font-black font-mono text-white mb-6 tracking-wider">
                    {formatTime(pomodoroSeconds)}
                  </div>

                  <div className="flex justify-center gap-3">
                    <button
                      onClick={() => setPomodoroIsRunning(!pomodoroIsRunning)}
                      className={`px-6 py-3 rounded-xl font-bold text-sm flex items-center gap-2 transition-all active:scale-95 ${
                        pomodoroIsRunning
                          ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                          : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                      }`}
                    >
                      {pomodoroIsRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                      <span>{pomodoroIsRunning ? 'Кідірту' : 'Бастау'}</span>
                    </button>

                    <button
                      onClick={() => {
                        setPomodoroIsRunning(false);
                        setPomodoroSeconds(pomodoroMode === 'work' ? 25 * 60 : 5 * 60);
                      }}
                      className="px-4 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm font-semibold transition-colors"
                      title="Қайта қосу"
                    >
                      <RotateCcw className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* 2. Blurting Widget */}
              {selectedMethod.toolType === 'blurting' && (
                <div className="bg-slate-950 rounded-2xl p-6 border border-slate-800">
                  <div className="flex items-center justify-between mb-3">
                    <div className="text-xs font-bold text-slate-300">
                      ⏱️ Қалған уақыт: <span className="font-mono text-amber-400 text-sm">{formatTime(blurtingSeconds)}</span>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => setBlurtingIsRunning(!blurtingIsRunning)}
                        className="px-3 py-1 rounded-lg bg-amber-500 text-slate-950 font-bold text-xs"
                      >
                        {blurtingIsRunning ? 'Кідірту' : '2 мин таймер бастау'}
                      </button>
                      <button
                        onClick={() => {
                          setBlurtingIsRunning(false);
                          setBlurtingSeconds(120);
                          setBlurtingText('');
                        }}
                        className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <textarea
                    value={blurtingText}
                    onChange={(e) => setBlurtingText(e.target.value)}
                    placeholder="Параграфтан есіңізде қалған барлық даталарды, есімдерді, терминдерді жылдам жазып тастаңыз (мысалы: 1826 Радлов, 1969 Ақышев, Сақ-тиграхауда шошақ бөрік...)"
                    rows={5}
                    className="w-full p-3 rounded-xl bg-slate-900 border border-slate-700 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-amber-400"
                  />
                  <div className="text-[11px] text-slate-500 mt-2 flex justify-between">
                    <span>Сөз саны: {blurtingText.trim() ? blurtingText.trim().split(/\s+/).length : 0} сөз</span>
                    <span>Таңба: {blurtingText.length}</span>
                  </div>
                </div>
              )}

              {/* 3. Cornell Notes Widget */}
              {selectedMethod.toolType === 'cornell' && (
                <div className="bg-slate-950 rounded-2xl p-5 border border-slate-800 space-y-3">
                  <div className="grid sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-1">
                      <label className="block text-[11px] font-bold text-amber-400 uppercase mb-1">
                        Кілт сөздер (Cues)
                      </label>
                      <textarea
                        value={cornellCues}
                        onChange={(e) => setCornellCues(e.target.value)}
                        placeholder="Күні, тұлға, сұрақтар..."
                        rows={4}
                        className="w-full p-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-amber-400"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-bold text-amber-400 uppercase mb-1">
                        Негізгі конспект (Notes)
                      </label>
                      <textarea
                        value={cornellNotes}
                        onChange={(e) => setCornellNotes(e.target.value)}
                        placeholder="Егжей-тегжейлі мәлімет, себептер..."
                        rows={4}
                        className="w-full p-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-amber-400"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-amber-400 uppercase mb-1">
                      Қорытынды (Summary - 2 сөйлем)
                    </label>
                    <input
                      type="text"
                      value={cornellSummary}
                      onChange={(e) => setCornellSummary(e.target.value)}
                      placeholder="Тақырыптың ең басты түйіні бір сөйлеммен..."
                      className="w-full p-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-amber-400"
                    />
                  </div>
                </div>
              )}

              {/* 4. Spaced Repetition Schedule Calculator */}
              {(selectedMethod.toolType === 'spaced_calc' || selectedMethod.id === 'spaced_repetition') && (
                <div className="bg-slate-950 rounded-2xl p-5 border border-slate-800">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4">
                    <label className="text-xs font-bold text-slate-300">
                      Тақырыпты оқыған күніңізді таңдаңыз:
                    </label>
                    <input
                      type="date"
                      value={baseDate}
                      onChange={(e) => setBaseDate(e.target.value)}
                      className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-amber-400"
                    />
                  </div>

                  <div className="space-y-2">
                    {getSpacedDates(baseDate).map((interval, i) => (
                      <div
                        key={i}
                        className="flex items-center justify-between p-2.5 rounded-xl bg-slate-900/80 border border-slate-800 text-xs"
                      >
                        <div className="flex items-center gap-2">
                          <span className="w-5 h-5 rounded-full bg-amber-500/20 text-amber-400 font-bold flex items-center justify-center text-[10px]">
                            {i + 1}
                          </span>
                          <span className="font-semibold text-slate-200">{interval.title}</span>
                        </div>
                        <span className="font-mono text-amber-300 font-bold">{interval.date}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 5. General Practice Card for Active Recall, Pareto, Feynman etc */}
              {!['pomodoro', 'blurting', 'cornell', 'spaced_calc'].includes(selectedMethod.toolType) && selectedMethod.id !== 'chinese_deep_focus' && selectedMethod.id !== 'spaced_repetition' && (
                <div className="bg-slate-950 rounded-2xl p-5 border border-slate-800 text-center">
                  <p className="text-xs text-slate-300 mb-4">
                    Бұл әдісті «Али курсының» кез келген деңгейінде қолданып, дайындығыңызды жаңа деңгейге көтеріңіз!
                  </p>
                  <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-bold">
                    <CheckCircle2 className="w-4 h-4 text-amber-400" />
                    <span>Курс деңгейлерінде автоматты түрде енгізілген</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
