import React, { useCallback, useEffect, useMemo, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  AlertOctagon,
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Code2,
  Cpu,
  Download,
  Gamepad2,
  HelpCircle,
  Laptop,
  Lightbulb,
  Lock,
  Map as MapIcon,
  Play,
  Trophy,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useShellLanguage } from '../../components/shell/navigation';
import { ProGate, usePro } from '../unt/gate';
import { PLAYGROUND_TEMPLATES, PYTHON_LESSONS, PYTHON_WORLDS } from './data/curriculum';
import { LessonInteractiveWidget } from './LessonInteractiveWidget';
import { PythonHeroStage } from './PythonHeroStage';
import { PythonIde, downloadPythonFile } from './PythonIde';
import { PythonSetupGuide } from './PythonSetupGuide';
import { WorldBiomeMap } from './WorldBiomeMap';
import {
  DEV_RANKS,
  PYTHON_BADGES,
  getDevRank,
  loadPythonProgress,
  recordLessonCompletion,
  savePythonProgress,
} from './progress';
import type { LessonTestResult, PlaygroundTemplate, PyRunResult, PythonLesson } from './types';
import './python.css';

type StudioView = 'map' | 'lesson' | 'setup' | 'playground' | 'ranks';
type TaskMode = 'warmup' | 'challenge';

export const PythonCourseMain: React.FC = () => {
  const { currentUser, addXpNotification, triggerCelebration, setActiveTab } = useApp();
  const [language] = useShellLanguage();
  const tr = (kk: string, ru: string) => (language === 'ru' ? ru : kk);
  const { pro } = usePro();

  const [view, setView] = useState<StudioView>('map');
  const [progress, setProgress] = useState(() => loadPythonProgress());
  const [activeLessonId, setActiveLessonId] = useState<string>(PYTHON_LESSONS[0].id);
  const [taskMode, setTaskMode] = useState<TaskMode>('warmup');
  const [proGateReason, setProGateReason] = useState<string | null>(null);

  const activeLesson: PythonLesson = useMemo(
    () => PYTHON_LESSONS.find((l) => l.id === activeLessonId) ?? PYTHON_LESSONS[0],
    [activeLessonId],
  );
  const activeWorld = useMemo(
    () => PYTHON_WORLDS.find((w) => w.id === activeLesson.worldId) ?? PYTHON_WORLDS[0],
    [activeLesson.worldId],
  );

  const codeStorageKey = `${activeLesson.id}:${taskMode}`;
  const currentTaskSpec = taskMode === 'warmup' ? activeLesson.warmup : activeLesson.challenge;

  const [lessonCode, setLessonCode] = useState<string>(
    () => progress.savedCode[codeStorageKey] || currentTaskSpec.starterCode,
  );
  const [lessonInputs, setLessonInputs] = useState<string>(() => (currentTaskSpec.defaultInputs || []).join('\n'));
  const [quizChoice, setQuizChoice] = useState<number | null>(null);
  const [hintLevel, setHintLevel] = useState(0);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [showSolution, setShowSolution] = useState(false);

  // Playground state
  const [activeTpl, setActiveTpl] = useState<PlaygroundTemplate>(PLAYGROUND_TEMPLATES[0]);
  const [pgCode, setPgCode] = useState<string>(PLAYGROUND_TEMPLATES[0].code);
  const [pgInputs, setPgInputs] = useState<string>((PLAYGROUND_TEMPLATES[0].defaultInputs || []).join('\n'));

  useEffect(() => {
    savePythonProgress(progress);
  }, [progress]);

  const rankInfo = useMemo(() => getDevRank(progress.xp), [progress.xp]);

  const loadTaskIntoEditor = useCallback(
    (lesson: PythonLesson, mode: TaskMode, savedMap: Record<string, string>) => {
      const spec = mode === 'warmup' ? lesson.warmup : lesson.challenge;
      const key = `${lesson.id}:${mode}`;
      setTaskMode(mode);
      setLessonCode(savedMap[key] || spec.starterCode);
      setLessonInputs((spec.defaultInputs || []).join('\n'));
      setHintLevel(0);
      setFailedAttempts(0);
      setShowSolution(false);
    },
    [],
  );

  const openLesson = useCallback(
    (lesson: PythonLesson) => {
      if (!lesson.free && !pro) {
        setProGateReason(
          tr(
            `${lesson.number}-сабақ («${lesson.title.kk}») және барлық 8 әлем (20 сабақ: алгоритмдер, GameDev, ИИ) платформаның Pro жазылымымен ашылады. Алғашқы 2 сабақ пен ПК орнату гайды тегін!`,
            `Урок ${lesson.number} («${lesson.title.ru}») и все 8 миров (20 уроков: алгоритмы ЕНТ, GameDev и ИИ) открываются с подпиской Pro платформы. Уроки 1–2 и гайд по установке на ПК бесплатны!`,
          ),
        );
        return;
      }
      setActiveLessonId(lesson.id);
      setQuizChoice(null);
      loadTaskIntoEditor(lesson, 'warmup', progress.savedCode);
      setView('lesson');
    },
    [pro, progress.savedCode, loadTaskIntoEditor, tr],
  );

  const openTemplate = (tpl: PlaygroundTemplate) => {
    if (!tpl.free && !pro) {
      setProGateReason(
        tr(
          `«${tpl.title.kk}» PRO жобасы SQUAD Pro жазылымымен ашылады.`,
          `PRO-шаблон «${tpl.title.ru}» открывается с подпиской Pro платформы.`,
        ),
      );
      return;
    }
    setActiveTpl(tpl);
    setPgCode(tpl.code);
    setPgInputs((tpl.defaultInputs || []).join('\n'));
    setView('playground');
  };

  const handleLessonCodeChange = (nextCode: string) => {
    setLessonCode(nextCode);
    setProgress((prev) => ({
      ...prev,
      savedCode: { ...prev.savedCode, [codeStorageKey]: nextCode },
    }));
  };

  const handleQuizAnswer = (idx: number) => {
    setQuizChoice(idx);
    if (idx === activeLesson.quickQuiz.answerIndex && !progress.quizPassed.includes(activeLesson.id)) {
      setProgress((prev) => ({
        ...prev,
        xp: prev.xp + 15,
        quizPassed: [...prev.quizPassed, activeLesson.id],
      }));
      addXpNotification?.(15, tr('Квиз дұрыс! +15 XP ⚡', 'Мини-тест пройден! +15 XP ⚡'));
    }
  };

  const handleTestsResult = (_results: LessonTestResult[], passedAll: boolean, res: PyRunResult | null) => {
    if (!passedAll) {
      setFailedAttempts((n) => n + 1);
      return;
    }

    if (taskMode === 'warmup') {
      if (!progress.completedWarmups.includes(activeLesson.id)) {
        setProgress((prev) => ({
          ...prev,
          xp: prev.xp + 20,
          completedWarmups: [...prev.completedWarmups, activeLesson.id],
        }));
        addXpNotification?.(20, tr('Разминка орындалды! Енді Басты миссияны орында +20 XP ⚡', 'Разминка пройдена! +20 XP — переходи к Главной миссии!'));
      }
      return;
    }

    const firstTry = failedAttempts === 0;
    const { next, earnedXp, newBadges } = recordLessonCompletion(progress, activeLesson, {
      firstTry,
      hasGame: !!res?.gameConfig,
      hasAi: (res?.aiVisuals.length ?? 0) > 0,
    });
    setProgress(next);

    if (earnedXp > 0) {
      addXpNotification?.(
        earnedXp,
        tr(`Сабақ #${activeLesson.number} толық аяқталды! +${earnedXp} XP`, `Урок #${activeLesson.number} полностью пройден! +${earnedXp} XP`),
      );
      triggerCelebration?.();
      try {
        if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
          confetti({ particleCount: 75, spread: 72, origin: { y: 0.65 } });
        }
      } catch {
        // ignore in headless mode
      }
    }

    if (newBadges.length > 0) {
      const badgeTitle = PYTHON_BADGES.find((b) => b.id === newBadges[0])?.title[language] || newBadges[0];
      addXpNotification?.(0, `${tr('Жаңа бейдж:', 'Новый бейдж:')} ${badgeTitle} 🏅`);
    }
  };

  const activeIdx = PYTHON_LESSONS.findIndex((l) => l.id === activeLesson.id);
  const nextLesson = activeIdx >= 0 ? PYTHON_LESSONS[activeIdx + 1] : undefined;

  return (
    <div className="py-studio">
      <PythonHeroStage
        language={language}
        xp={progress.xp}
        streak={progress.streak}
        completedCount={progress.completedLessons.length}
        totalLessons={PYTHON_LESSONS.length}
        rank={rankInfo}
        pro={pro}
        onUpgradeClick={() => setActiveTab('subscription')}
      />

      {/* Tactile Dәpter View Switcher */}
      <nav className="py-view-tabs" aria-label="Python Academy navigation">
        <button type="button" className="py-view-tab" data-active={view === 'map'} onClick={() => setView('map')}>
          <MapIcon size={15} />
          <span>{tr('8 Әлем картасы (20 сабақ)', 'Карта 8 миров (20 уроков)')}</span>
        </button>

        <button type="button" className="py-view-tab" data-active={view === 'lesson'} onClick={() => setView('lesson')}>
          <Code2 size={15} />
          <span>{tr('Сабақ', 'Урок')} #{activeLesson.number}</span>
        </button>

        <button type="button" className="py-view-tab" data-active={view === 'setup'} onClick={() => setView('setup')}>
          <Laptop size={15} />
          <span>{tr('ПК-ге орнату & VS Code', 'Установка на ПК & VS Code')}</span>
        </button>

        <button type="button" className="py-view-tab" data-active={view === 'playground'} onClick={() => setView('playground')}>
          <Gamepad2 size={15} />
          <span>{tr('Песочница: Ойын & ИИ', 'Песочница: Игры и ИИ')}</span>
        </button>

        <button type="button" className="py-view-tab" data-active={view === 'ranks'} onClick={() => setView('ranks')}>
          <Trophy size={15} />
          <span>{tr('Бейдждер & Сертификат', 'Достижения и Сертификат')}</span>
        </button>
      </nav>

      {/* ── VIEW 1: 8 THEMED WORLDS BIOME MAP ── */}
      {view === 'map' && (
        <WorldBiomeMap
          worlds={PYTHON_WORLDS}
          lessons={PYTHON_LESSONS}
          completedLessons={progress.completedLessons}
          pro={pro}
          language={language}
          onSelectLesson={openLesson}
        />
      )}

      {/* ── VIEW 2: WORLD-THEMED LESSON STUDIO ── */}
      {view === 'lesson' && (
        <div className="space-y-4" style={{ '--world-accent': activeWorld.accent } as React.CSSProperties}>
          <div className="py-lesson-nav">
            <button type="button" className="py-paper-btn" onClick={() => setView('map')}>
              <ArrowLeft size={14} />
              <span>{tr('Әлемдер картасына оралу', 'К карте 8 миров')}</span>
            </button>

            <span className="py-world-chip" style={{ background: activeWorld.accent, color: '#111111' }}>
              {activeWorld.title[language]}
            </span>

            {nextLesson && (
              <button type="button" className="py-paper-btn py-paper-btn--primary" onClick={() => openLesson(nextLesson)}>
                <span>{tr('Келесі:', 'Следующий:')} #{nextLesson.number}</span>
                {!nextLesson.free && !pro ? <Lock size={13} /> : <ArrowRight size={14} />}
              </button>
            )}
          </div>

          <div className="py-workspace">
            {/* Left Notebook Column: Deep Theory + Interactive Lab + Pitfall + Cheat-Sheet + Quiz */}
            <aside className="py-lesson-notebook">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className={activeLesson.free ? 'py-tag py-tag--free' : 'py-tag py-tag--pro'}>
                  {activeLesson.free ? tr('ТЕГІН САБАҚ', 'БЕСПЛАТНЫЙ УРОК') : 'PRO'}
                </span>
                <span className="text-xs font-extrabold text-slate-900">
                  🏆 +{activeLesson.xp} XP · ⏱ {activeLesson.durationMin} {tr('мин', 'мин')}
                </span>
              </div>

              <h2 className="py-notebook-title">{activeLesson.title[language]}</h2>
              <p className="py-notebook-sub">{activeLesson.subtitle[language]}</p>

              {/* Deep Theory Blocks */}
              {activeLesson.theory.map((block, idx) => (
                <article key={idx} className="py-theory-sheet">
                  <h3>
                    <BookOpen size={15} />
                    <span>{block.heading[language]}</span>
                  </h3>
                  <p>{block.body[language]}</p>
                  {block.codeExample && (
                    <div className="py-example-box">
                      <div className="flex items-center justify-between px-3 py-1.5 bg-slate-900 border-b border-slate-800 text-[11px] text-slate-300">
                        <span>Python</span>
                        <button
                          type="button"
                          onClick={() => handleLessonCodeChange(block.codeExample!)}
                          className="text-emerald-300 font-bold hover:underline flex items-center gap-1 cursor-pointer bg-transparent border-0 p-0"
                        >
                          <Play size={11} /> {tr('Редакторда сынау', 'Вставить в редактор')}
                        </button>
                      </div>
                      <pre>{block.codeExample}</pre>
                      {block.sampleOutput && (
                        <div className="px-3 py-1.5 bg-black/50 text-[11px] font-mono text-emerald-300 border-t border-slate-800">
                          Out: {block.sampleOutput}
                        </div>
                      )}
                    </div>
                  )}
                </article>
              ))}

              {/* Interactive Concept Lab Widget */}
              <LessonInteractiveWidget
                kind={activeLesson.widget}
                language={language}
                onOpenSetup={() => setView('setup')}
              />

              {/* Pitfall Alert: Wrong vs Right */}
              <div className="py-pitfall-card">
                <div className="flex items-center gap-1.5 text-xs font-black text-rose-900">
                  <AlertOctagon size={14} />
                  <span>{tr('Жаңа бастаушының тұзағы ⚠️', 'Ловушка новичка ⚠️')}</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11.5px] font-mono">
                  <pre className="m-0 rounded-lg bg-rose-950 text-rose-200 p-2 overflow-x-auto">❌ {activeLesson.pitfall.wrong}</pre>
                  <pre className="m-0 rounded-lg bg-emerald-950 text-emerald-200 p-2 overflow-x-auto">✅ {activeLesson.pitfall.right}</pre>
                </div>
                <p className="m-0 text-xs text-slate-800 font-medium">{activeLesson.pitfall.explanation[language]}</p>
              </div>

              {/* Cheat-Sheet */}
              <div className="py-cheat-card">
                <strong className="text-xs font-black uppercase tracking-wider text-slate-800">
                  📌 {tr('Сабақ шпаргалкасы', 'Шпаргалка урока')}
                </strong>
                <div className="space-y-1">
                  {activeLesson.cheatSheet.map((c) => (
                    <div key={c.syntax} className="flex flex-wrap items-center justify-between gap-2 text-xs border-b border-slate-300/60 pb-1 last:border-0">
                      <code className="font-mono font-bold text-slate-950 bg-white/80 px-1.5 py-0.5 rounded border border-slate-300">
                        {c.syntax}
                      </code>
                      <span className="text-slate-700 font-medium">{c.meaning[language]}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Quick Quiz */}
              <div className="py-quiz-sheet">
                <div className="flex items-center gap-1.5 text-xs font-black text-purple-900">
                  <HelpCircle size={14} />
                  <span>{tr('Түсінгеніңді тексер (+15 XP)', 'Быстрая проверка (+15 XP)')}</span>
                </div>
                <p className="m-0 text-xs font-bold text-slate-900 whitespace-pre-wrap">
                  {activeLesson.quickQuiz.question[language]}
                </p>
                <div className="flex flex-col gap-1.5">
                  {activeLesson.quickQuiz.options.map((opt, idx) => {
                    let state: 'correct' | 'wrong' | undefined;
                    if (quizChoice !== null) {
                      if (idx === activeLesson.quickQuiz.answerIndex) state = 'correct';
                      else if (idx === quizChoice) state = 'wrong';
                    }
                    return (
                      <button
                        key={idx}
                        type="button"
                        className="py-quiz-choice"
                        data-state={state}
                        onClick={() => handleQuizAnswer(idx)}
                      >
                        {opt[language]}
                      </button>
                    );
                  })}
                </div>
                {quizChoice !== null && (
                  <p className="m-0 text-xs font-semibold text-slate-800">{activeLesson.quickQuiz.explanation[language]}</p>
                )}
              </div>

              {/* Optional Desktop Export Card */}
              {activeLesson.desktopExport && (
                <div className="py-desktop-export">
                  <div className="flex items-center justify-between gap-2">
                    <strong className="text-xs font-black text-cyan-200">
                      💻 {activeLesson.desktopExport.label[language]}
                    </strong>
                    <button
                      type="button"
                      className="py-btn py-btn--test"
                      onClick={() => downloadPythonFile(activeLesson.desktopExport!.filename, activeLesson.desktopExport!.code)}
                    >
                      <Download size={13} />
                      <span>{activeLesson.desktopExport.filename}</span>
                    </button>
                  </div>
                  <code className="text-[11px] text-emerald-300 font-mono">{activeLesson.desktopExport.runHint}</code>
                </div>
              )}
            </aside>

            {/* Right Column: Two-Stage Practice Selector (Warmup A + Boss Mission B) + Live IDE */}
            <div className="space-y-3">
              <div className="py-mission-panel">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <div className="flex gap-2">
                    <button
                      type="button"
                      className="py-task-switch"
                      data-active={taskMode === 'warmup'}
                      onClick={() => loadTaskIntoEditor(activeLesson, 'warmup', progress.savedCode)}
                    >
                      <span>{tr('1. Разминка (+20 XP)', '1. Разминка (+20 XP)')}</span>
                      {progress.completedWarmups.includes(activeLesson.id) && ' ✓'}
                    </button>
                    <button
                      type="button"
                      className="py-task-switch"
                      data-active={taskMode === 'challenge'}
                      onClick={() => loadTaskIntoEditor(activeLesson, 'challenge', progress.savedCode)}
                    >
                      <span>{tr(`2. Басты миссия (+${activeLesson.xp} XP)`, `2. Главная миссия (+${activeLesson.xp} XP)`)}</span>
                      {progress.completedLessons.includes(activeLesson.id) && ' ✓'}
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 text-sm font-black text-cyan-300 mb-1">
                  <Cpu size={15} />
                  <span>{currentTaskSpec.title[language]}</span>
                </div>
                <p className="m-0 text-xs text-slate-200 whitespace-pre-wrap leading-relaxed">
                  {currentTaskSpec.prompt[language]}
                </p>

                {taskMode === 'challenge' && (
                  <div className="flex flex-wrap gap-2 mt-2.5">
                    {hintLevel < activeLesson.challenge.hints.length && (
                      <button type="button" className="py-btn" onClick={() => setHintLevel((h) => h + 1)}>
                        <Lightbulb size={13} className="text-amber-300" />
                        <span>{tr('Көмек алу', 'Подсказка')}</span>
                      </button>
                    )}
                    {(failedAttempts >= 1 || showSolution) && (
                      <button type="button" className="py-btn" onClick={() => setShowSolution((s) => !s)}>
                        <span>{showSolution ? tr('Эталонды жасыру', 'Скрыть эталон') : tr('Эталонды көру', 'Показать эталон')}</span>
                      </button>
                    )}
                  </div>
                )}

                {taskMode === 'challenge' && hintLevel > 0 && (
                  <div className="mt-2 rounded-lg bg-amber-500/15 border border-amber-400/40 p-2.5 text-xs text-amber-100">
                    💡 {activeLesson.challenge.hints[Math.min(hintLevel - 1, activeLesson.challenge.hints.length - 1)][language]}
                  </div>
                )}

                {taskMode === 'challenge' && showSolution && (
                  <div className="mt-2 space-y-1.5">
                    <pre className="py-console-pre text-amber-200">{activeLesson.challenge.solutionCode}</pre>
                    <button
                      type="button"
                      className="py-btn"
                      onClick={() => handleLessonCodeChange(activeLesson.challenge.solutionCode)}
                    >
                      <span>{tr('Эталонды редакторға қою', 'Вставить в редактор')}</span>
                    </button>
                  </div>
                )}
              </div>

              <PythonIde
                key={`${activeLesson.id}-${taskMode}`}
                code={lessonCode}
                onChange={handleLessonCodeChange}
                starterCode={currentTaskSpec.starterCode}
                inputsText={lessonInputs}
                onInputsChange={setLessonInputs}
                language={language}
                filename={`lesson_${String(activeLesson.number).padStart(2, '0')}.py`}
                tests={currentTaskSpec.tests}
                taskPrompt={currentTaskSpec.prompt[language]}
                onTestsResult={handleTestsResult}
              />
            </div>
          </div>
        </div>
      )}

      {/* ── VIEW 3: PC SETUP GUIDE & TERMINAL SIMULATOR ── */}
      {view === 'setup' && <PythonSetupGuide language={language} />}

      {/* ── VIEW 4: PLAYGROUND & GAME/AI LAB ── */}
      {view === 'playground' && (
        <div className="py-workspace">
          <aside className="py-lesson-notebook">
            <h2 className="py-notebook-title flex items-center gap-2">
              <Gamepad2 size={20} />
              <span>{tr('Песочница: Ойын & ИИ зертханасы', 'Песочница: Игры и ИИ')}</span>
            </h2>
            <p className="py-notebook-sub">
              {tr(
                'Дайын жобаны таңдап, кодын өзгерт де, «Іске қосу» батырмасын бас немесе .py ретінде ПК-ге жүктеп ал!',
                'Меняй код и запускай прямо здесь, или скачивай готовый .py файл себе на компьютер!',
              )}
            </p>
            <div className="space-y-2.5">
              {PLAYGROUND_TEMPLATES.map((tpl) => {
                const locked = !tpl.free && !pro;
                const selected = activeTpl.id === tpl.id;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => openTemplate(tpl)}
                    className="py-lesson-sticker w-full"
                    data-done={selected || undefined}
                    data-locked={locked || undefined}
                  >
                    <div className="py-sticker-body">
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                        <span className={tpl.free ? 'py-tag py-tag--free' : 'py-tag py-tag--pro'}>
                          {tpl.free ? tr('ТЕГІН ДЕМО', 'ДЕМО БЕСПЛАТНО') : locked ? '🔒 PRO' : 'PRO'}
                        </span>
                        <span className="text-[11px] font-black uppercase text-slate-600">{tpl.sphere}</span>
                      </div>
                      <strong className="py-sticker-title">{tpl.title[language]}</strong>
                      <p className="py-sticker-desc">{tpl.desc[language]}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </aside>

          <PythonIde
            key={`pg-${activeTpl.id}`}
            code={pgCode}
            onChange={setPgCode}
            starterCode={activeTpl.code}
            inputsText={pgInputs}
            onInputsChange={setPgInputs}
            language={language}
            filename={`${activeTpl.id}.py`}
            taskPrompt={activeTpl.desc[language]}
            autoRunOnMount
          />
        </div>
      )}

      {/* ── VIEW 5: ACHIEVEMENTS, RANKS & VIP CERTIFICATE ── */}
      {view === 'ranks' && (
        <div className="space-y-5">
          {/* VIP Certificate Card */}
          <section className="py-certificate">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="py-tag py-tag--pro">👑 VIP CERTIFICATE · UBT SQUAD ACADEMY</span>
                <h2 className="py-cert-title">
                  {tr('Python Бағдарламашы Сертификаты', 'Именной VIP Сертификат Python')}
                </h2>
                <p className="m-0 text-xs text-slate-300">
                  {tr('Студент:', 'Выпускник:')} <strong className="text-amber-300">{currentUser?.name || 'SQUAD Developer'}</strong> ·{' '}
                  {progress.completedLessons.length} / {PYTHON_LESSONS.length} {tr('сабақ өтілді', 'уроков пройдено')}
                </p>
              </div>
              <div className="text-right">
                <div className="text-2xl font-black text-emerald-300">
                  {Math.round((progress.completedLessons.length / PYTHON_LESSONS.length) * 100)}%
                </div>
                <div className="text-[11px] text-slate-400">
                  {progress.completedLessons.length >= PYTHON_LESSONS.length
                    ? tr('СЕРТИФИКАТ АШЫЛДЫ 🎉', 'ПОЛНЫЙ ВЫПУСК ПОЛУЧЕН 🎉')
                    : tr('20/20 аяқтап сертификат ал', 'Пройди 20/20 уроков для диплома')}
                </div>
              </div>
            </div>
          </section>

          <section className="py-paper-card">
            <h2 className="py-paper-h2 flex items-center gap-2">
              <Award size={18} />
              <span>{tr('Бағдарламашы рангтары', 'Карьерная лестница')}</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {DEV_RANKS.map((r) => {
                const reached = progress.xp >= r.minXp;
                return (
                  <div
                    key={r.id}
                    className="rounded-2xl p-3 border-2 border-slate-950"
                    style={{
                      background: reached ? r.color : '#ece5d6',
                      opacity: reached ? 1 : 0.65,
                      color: '#111111',
                    }}
                  >
                    <div className="text-2xl">{r.icon}</div>
                    <strong className="text-sm font-black block">{r.title[language]}</strong>
                    <span className="text-xs font-bold">{r.minXp} XP · {reached ? '✓' : tr('Алда', 'Впереди')}</span>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="py-paper-card">
            <h2 className="py-paper-h2">{tr('Бейдждер коллекциясы', 'Бейджи и трофеи')}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {PYTHON_BADGES.map((b) => {
                const unlocked = progress.badges.includes(b.id);
                return (
                  <div
                    key={b.id}
                    className="rounded-2xl p-3 border-2 border-slate-950 space-y-1"
                    style={{
                      background: unlocked ? '#5ee38f' : '#ece5d6',
                      color: '#111111',
                      opacity: unlocked ? 1 : 0.72,
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-2xl">{b.icon}</span>
                      <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-slate-950 text-white">
                        {unlocked ? tr('Ашылды', 'Открыт') : tr('Жабық', 'Закрыт')}
                      </span>
                    </div>
                    <strong className="text-sm font-black block">{b.title[language]}</strong>
                    <p className="m-0 text-xs font-medium">{b.desc[language]}</p>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {proGateReason && <ProGate reason={proGateReason} onClose={() => setProGateReason(null)} />}
    </div>
  );
};
