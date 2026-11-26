import React, { useCallback, useEffect, useMemo, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Code2,
  Cpu,
  Crown,
  Flame,
  Gamepad2,
  HelpCircle,
  Lightbulb,
  Lock,
  Map as MapIcon,
  Rocket,
  Sparkles,
  Terminal,
  Trophy,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useShellLanguage } from '../../components/shell/navigation';
import { ProGate, usePro } from '../unt/gate';
import { openMajorUpdate } from '../feedback/bus';
import { PLAYGROUND_TEMPLATES, PYTHON_LESSONS, PYTHON_WORLDS } from './data/curriculum';
import { PythonIde } from './PythonIde';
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

type StudioView = 'map' | 'lesson' | 'playground' | 'ranks';

export const PythonCourseMain: React.FC = () => {
  const { addXpNotification, triggerCelebration, setActiveTab } = useApp();
  const [language] = useShellLanguage();
  const tr = (kk: string, ru: string) => (language === 'ru' ? ru : kk);
  const { pro } = usePro();

  const [view, setView] = useState<StudioView>('map');
  const [progress, setProgress] = useState(() => loadPythonProgress());
  const [activeLessonId, setActiveLessonId] = useState<string>(PYTHON_LESSONS[0].id);
  const [proGateReason, setProGateReason] = useState<string | null>(null);

  // Per-lesson working state
  const activeLesson: PythonLesson = useMemo(
    () => PYTHON_LESSONS.find((l) => l.id === activeLessonId) ?? PYTHON_LESSONS[0],
    [activeLessonId],
  );
  const [lessonCode, setLessonCode] = useState<string>(
    () => progress.savedCode[activeLesson.id] || activeLesson.challenge.starterCode,
  );
  const [lessonInputs, setLessonInputs] = useState<string>(() => (activeLesson.challenge.defaultInputs || []).join('\n'));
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

  const openLesson = useCallback(
    (lesson: PythonLesson) => {
      if (!lesson.free && !pro) {
        setProGateReason(
          tr(
            `${lesson.number}-сабақ («${lesson.title.kk}») және толық курс (GameDev, ИИ, ҰБТ алгоритмдері) SQUAD Pro жазылымында ашылады. Алғашқы 2 сабақ барлығына тегін!`,
            `Урок ${lesson.number} («${lesson.title.ru}») и весь полный курс (алгоритмы ЕНТ, GameDev, ИИ) открываются с подпиской Pro платформы. Первые 2 урока доступны бесплатно!`,
          ),
        );
        return;
      }
      setActiveLessonId(lesson.id);
      setLessonCode(progress.savedCode[lesson.id] || lesson.challenge.starterCode);
      setLessonInputs((lesson.challenge.defaultInputs || []).join('\n'));
      setQuizChoice(null);
      setHintLevel(0);
      setFailedAttempts(0);
      setShowSolution(false);
      setView('lesson');
    },
    [pro, progress.savedCode, tr],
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
      savedCode: { ...prev.savedCode, [activeLesson.id]: nextCode },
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
      addXpNotification?.(15, tr('Квиз дұрыс! +15 XP ⚡', 'Квиз решён верно! +15 XP ⚡'));
    }
  };

  const handleTestsResult = (_results: LessonTestResult[], passedAll: boolean, res: PyRunResult | null) => {
    if (!passedAll) {
      setFailedAttempts((n) => n + 1);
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
        tr(`Python сабағы өтілді! +${earnedXp} XP`, `Урок Python пройден! +${earnedXp} XP`),
      );
      triggerCelebration?.();
      try {
        if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
          confetti({ particleCount: 70, spread: 70, origin: { y: 0.65 } });
        }
      } catch {
        // ignore headless confetti failures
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
      {/* ── Hero HUD ── */}
      <header className="py-hero">
        <div className="py-hero-left">
          <span className="py-kicker">
            <Terminal size={13} />
            <span>UBT SQUAD PYTHON STUDIO · 0 → PRO</span>
          </span>
          <h1 className="py-title">
            {tr('Python бағдарламалау: нөлден ойындар мен ИИ-ге дейін', 'Курс Python: от первого print() до игр и ИИ')}
          </h1>
          <p className="py-subtitle">
            {tr(
              'Браузердегі тірі IDE, жады отладчигі, авто-тесттер, GameDev және ИИ-модельдер. 1–2 сабақ ТЕГІН, толық курс Pro жазылымында.',
              'Встроенная Python IDE с отладчиком памяти, авто-тестами, движком мини-игр и AI-лабораторией. Первые 2 урока бесплатно — полный курс по подписке Pro.',
            )}
          </p>
        </div>

        <div className="py-hud-grid">
          <div className="py-hud-card">
            <span className="py-hud-label">{tr('Ранг', 'Ранг разработчика')}</span>
            <span className="py-hud-val" style={{ color: rankInfo.current.color }}>
              {rankInfo.current.icon} {rankInfo.current.title[language]}
            </span>
            <div className="py-xp-bar">
              <div className="py-xp-fill" style={{ width: `${rankInfo.progressPct}%` }} />
            </div>
          </div>

          <div className="py-hud-card">
            <span className="py-hud-label">Python XP</span>
            <span className="py-hud-val text-cyan-300">
              <Sparkles size={15} /> {progress.xp} XP
            </span>
            <span className="text-[11px] text-slate-400">
              {rankInfo.next ? `${tr('Келесі:', 'До ранга:')} ${rankInfo.next.minXp} XP` : 'MAX RANK 👑'}
            </span>
          </div>

          <div className="py-hud-card">
            <span className="py-hud-label">{tr('Прогресс', 'Пройдено')}</span>
            <span className="py-hud-val text-emerald-300">
              <CheckCircle2 size={15} /> {progress.completedLessons.length} / {PYTHON_LESSONS.length}
            </span>
            <span className="text-[11px] text-slate-400">
              {progress.badges.length} / {PYTHON_BADGES.length} {tr('бейдж', 'бейджей')}
            </span>
          </div>

          <div className="py-hud-card">
            <span className="py-hud-label">{tr('Серия (Streak)', 'Ударная серия')}</span>
            <span className="py-hud-val text-amber-300">
              <Flame size={15} /> {progress.streak} {tr('күн', 'дн.')}
            </span>
            <button
              type="button"
              onClick={openMajorUpdate}
              className="text-left text-[11px] text-purple-300 hover:underline bg-transparent border-0 p-0 cursor-pointer"
            >
              ✨ {tr('Жаңарту шолуы', 'Шоу-презентация')}
            </button>
          </div>
        </div>
      </header>

      {/* ── Navigation Tabs & Pro Status ── */}
      <div className="py-nav-bar">
        <nav className="py-tabs" aria-label="Python Studio navigation">
          <button type="button" className="py-tab-btn" data-active={view === 'map'} onClick={() => setView('map')}>
            <MapIcon size={15} />
            <span>{tr('Курс картасы (15 сабақ)', 'Карта курса (15 уроков)')}</span>
          </button>
          <button type="button" className="py-tab-btn" data-active={view === 'lesson'} onClick={() => setView('lesson')}>
            <Code2 size={15} />
            <span>
              {tr('Сабақ', 'Урок')} #{activeLesson.number}
            </span>
          </button>
          <button type="button" className="py-tab-btn" data-active={view === 'playground'} onClick={() => setView('playground')}>
            <Gamepad2 size={15} />
            <span>{tr('Песочница: Ойын & ИИ', 'Песочница: Игры и ИИ')}</span>
          </button>
          <button type="button" className="py-tab-btn" data-active={view === 'ranks'} onClick={() => setView('ranks')}>
            <Trophy size={15} />
            <span>{tr('Бейдждер & Рангтар', 'Достижения')}</span>
          </button>
        </nav>

        <button
          type="button"
          className="py-plan-pill"
          data-pro={pro || undefined}
          onClick={() => {
            if (!pro) setActiveTab('subscription');
          }}
        >
          <Crown size={14} />
          {pro
            ? tr('PRO белсенді · Барлық сабақ ашық', 'PRO активен · Весь курс открыт')
            : tr('1–2 сабақ ТЕГІН · Толық курсты Pro-мен ашу →', 'Уроки 1–2 бесплатно · Открыть всё с Pro →')}
        </button>
      </div>

      {/* ── VIEW 1: COURSE ROADMAP ── */}
      {view === 'map' && (
        <div className="py-roadmap">
          {!pro && (
            <div className="rounded-2xl bg-gradient-to-r from-amber-500/15 via-purple-500/15 to-cyan-500/15 border border-amber-400/35 p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="text-sm font-black text-amber-200 flex items-center gap-2">
                  <Rocket size={16} />
                  <span>{tr('Алғашқы 2 сабақты ТЕГІН баста!', 'Начни первые 2 урока БЕСПЛАТНО прямо сейчас!')}</span>
                </div>
                <p className="m-0 text-xs text-slate-300">
                  {tr(
                    '1–2 сабақтан кейін ойындар, ҰБТ алгоритмдері және ИИ модельдері бар барлық 15 сабақ платформаның Pro жазылымымен ашылады.',
                    'Попробуй бесплатно уроки 1 и 2, а полный доступ ко всем 15 урокам (Алгоритмы ЕНТ, GameDev и ИИ) уже включён в обычную подписку Pro.',
                  )}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button type="button" className="py-btn py-btn--run" onClick={() => openLesson(PYTHON_LESSONS[0])}>
                  <Terminal size={14} />
                  <span>{tr('1-сабақты бастау', 'Открыть Урок 1')}</span>
                </button>
                <button type="button" className="py-btn" onClick={() => setActiveTab('subscription')}>
                  <Crown size={14} className="text-amber-300" />
                  <span>{tr('Pro тарифтері', 'Перейти к Pro')}</span>
                </button>
              </div>
            </div>
          )}

          {PYTHON_WORLDS.map((world) => {
            const worldLessons = PYTHON_LESSONS.filter((l) => l.worldId === world.id);
            return (
              <section key={world.id} className="py-world">
                <div className="py-world-head">
                  <div>
                    <h2 className="py-world-title" style={{ color: world.accent }}>
                      {world.title[language]}
                    </h2>
                    <p className="py-world-sub">{world.subtitle[language]}</p>
                  </div>
                  <span className="text-xs font-bold text-slate-400">
                    {worldLessons.filter((l) => progress.completedLessons.includes(l.id)).length} / {worldLessons.length}{' '}
                    {tr('аяқталды', 'выполнено')}
                  </span>
                </div>

                <div className="py-lesson-grid">
                  {worldLessons.map((lesson) => {
                    const done = progress.completedLessons.includes(lesson.id);
                    const locked = !lesson.free && !pro;
                    return (
                      <button
                        key={lesson.id}
                        type="button"
                        className="py-lesson-card"
                        data-done={done || undefined}
                        data-locked={locked || undefined}
                        onClick={() => openLesson(lesson)}
                      >
                        <div className="py-lesson-top">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            {lesson.free ? (
                              <span className="py-badge py-badge--free">{tr('Тегін', 'Бесплатно')}</span>
                            ) : locked ? (
                              <span className="py-badge py-badge--pro">
                                <Lock size={10} /> PRO
                              </span>
                            ) : (
                              <span className="py-badge py-badge--pro">PRO ✓</span>
                            )}
                            {lesson.isBoss && <span className="py-badge py-badge--boss">👑 BOSS</span>}
                            {done && <span className="py-badge py-badge--done">✓ {tr('Дайын', 'Пройден')}</span>}
                          </div>
                          <span className="text-[11px] font-extrabold text-cyan-300">+{lesson.xp} XP</span>
                        </div>

                        <strong className="text-sm font-extrabold text-white leading-snug">
                          {lesson.title[language]}
                        </strong>
                        <p className="m-0 text-xs text-slate-300 leading-relaxed">{lesson.subtitle[language]}</p>

                        <div className="mt-auto pt-2 flex items-center justify-between text-[11px] text-slate-400">
                          <span>⏱ {lesson.durationMin} {tr('мин', 'мин')}</span>
                          <span className="text-cyan-300 font-bold flex items-center gap-1">
                            {locked ? tr('Pro-мен ашу', 'Открыть с Pro') : tr('Код жазу', 'К практике')}
                            <ArrowRight size={12} />
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {/* ── VIEW 2: ACTIVE LESSON + LIVE IDE ── */}
      {view === 'lesson' && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button type="button" className="py-btn" onClick={() => setView('map')}>
              <ArrowLeft size={14} />
              <span>{tr('Курс картасына оралу', 'Назад к карте курса')}</span>
            </button>

            <div className="flex items-center gap-2">
              {nextLesson && (
                <button type="button" className="py-btn py-btn--run" onClick={() => openLesson(nextLesson)}>
                  <span>
                    {tr('Келесі:', 'Далее:')} #{nextLesson.number}
                  </span>
                  {!nextLesson.free && !pro ? <Lock size={13} /> : <ArrowRight size={14} />}
                </button>
              )}
            </div>
          </div>

          <div className="py-workspace">
            {/* Left Pane: Theory + Quick Quiz + Mission */}
            <aside className="py-lesson-pane">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="py-badge py-badge--free">
                  {activeLesson.free ? tr('Тегін сабақ', 'Бесплатный урок') : 'PRO'}
                </span>
                <span className="text-xs font-extrabold text-amber-300">🏆 +{activeLesson.xp} XP</span>
              </div>

              <h2 className="m-0 text-lg font-black text-white leading-snug">{activeLesson.title[language]}</h2>

              {activeLesson.theory.map((block, idx) => (
                <div key={idx} className="py-theory-card">
                  <h4 className="flex items-center gap-1.5">
                    <BookOpen size={14} />
                    <span>{block.heading[language]}</span>
                  </h4>
                  <p>{block.body[language]}</p>
                  {block.codeExample && <pre className="py-code-sample">{block.codeExample}</pre>}
                </div>
              ))}

              {/* Quick Quiz */}
              <div className="py-quiz-box">
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-purple-300">
                  <HelpCircle size={14} />
                  <span>{tr('Жылдам тексеру (+15 XP)', 'Мини-тест (+15 XP)')}</span>
                </div>
                <p className="m-0 text-xs text-white whitespace-pre-wrap font-semibold">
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
                        className="py-quiz-opt"
                        data-state={state}
                        onClick={() => handleQuizAnswer(idx)}
                      >
                        {opt[language]}
                      </button>
                    );
                  })}
                </div>
                {quizChoice !== null && (
                  <p className="m-0 text-[11.5px] text-cyan-200">{activeLesson.quickQuiz.explanation[language]}</p>
                )}
              </div>

              {/* Practical Challenge Brief */}
              <div className="py-mission-box">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-black text-cyan-300 flex items-center gap-1.5">
                    <Cpu size={14} />
                    {activeLesson.challenge.title[language]}
                  </span>
                </div>
                <p className="m-0 text-xs text-slate-100 whitespace-pre-wrap leading-relaxed">
                  {activeLesson.challenge.prompt[language]}
                </p>

                <div className="flex flex-wrap gap-2 pt-1">
                  {hintLevel < activeLesson.challenge.hints.length && (
                    <button type="button" className="py-btn" onClick={() => setHintLevel((h) => h + 1)}>
                      <Lightbulb size={13} className="text-amber-300" />
                      <span>{tr('Көмек алу', 'Подсказка')}</span>
                    </button>
                  )}

                  {(failedAttempts >= 1 || showSolution) && (
                    <button
                      type="button"
                      className="py-btn"
                      onClick={() => {
                        setShowSolution((s) => !s);
                      }}
                    >
                      <span>{showSolution ? tr('Эталонды жасыру', 'Скрыть решение') : tr('Эталонды көру', 'Показать эталон')}</span>
                    </button>
                  )}
                </div>

                {hintLevel > 0 && (
                  <div className="rounded-lg bg-amber-500/10 border border-amber-400/30 p-2.5 text-xs text-amber-100">
                    💡 {activeLesson.challenge.hints[Math.min(hintLevel - 1, activeLesson.challenge.hints.length - 1)][language]}
                  </div>
                )}

                {showSolution && (
                  <div className="space-y-1.5">
                    <pre className="py-code-sample">{activeLesson.challenge.solutionCode}</pre>
                    <button
                      type="button"
                      className="py-btn"
                      onClick={() => handleLessonCodeChange(activeLesson.challenge.solutionCode)}
                    >
                      <span>{tr('Редакторға қою', 'Вставить в редактор')}</span>
                    </button>
                  </div>
                )}
              </div>
            </aside>

            {/* Right Pane: Live Python IDE */}
            <PythonIde
              key={activeLesson.id}
              code={lessonCode}
              onChange={handleLessonCodeChange}
              starterCode={activeLesson.challenge.starterCode}
              inputsText={lessonInputs}
              onInputsChange={setLessonInputs}
              language={language}
              tests={activeLesson.challenge.tests}
              taskPrompt={activeLesson.challenge.prompt[language]}
              onTestsResult={handleTestsResult}
            />
          </div>
        </div>
      )}

      {/* ── VIEW 3: PLAYGROUND & GAME/AI LAB ── */}
      {view === 'playground' && (
        <div className="py-workspace">
          <aside className="py-lesson-pane">
            <h2 className="m-0 text-base font-black text-white flex items-center gap-2">
              <Gamepad2 size={18} className="text-cyan-400" />
              <span>{tr('Дайын жобалар мен аркадалар', 'Готовые шаблоны: Игры, Графика и ИИ')}</span>
            </h2>
            <p className="m-0 text-xs text-slate-300">
              {tr(
                'Дайын жобаны таңдап, кодын өзгерт де, «Іске қосу» батырмасын бас — нәтиже бірден оң жақта тіріледі!',
                'Выбирай проект, меняй числа и логику в редакторе и запускай — игры и графики работают прямо здесь.',
              )}
            </p>
            <div className="space-y-2">
              {PLAYGROUND_TEMPLATES.map((tpl) => {
                const locked = !tpl.free && !pro;
                const selected = activeTpl.id === tpl.id;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => openTemplate(tpl)}
                    className="py-lesson-card w-full"
                    data-done={selected || undefined}
                    data-locked={locked || undefined}
                  >
                    <div className="py-lesson-top">
                      <span className={tpl.free ? 'py-badge py-badge--free' : 'py-badge py-badge--pro'}>
                        {tpl.free ? tr('Тегін демо', 'Демо бесплатно') : locked ? '🔒 PRO' : 'PRO'}
                      </span>
                      <span className="text-[11px] uppercase font-bold text-slate-400">{tpl.sphere}</span>
                    </div>
                    <strong className="text-xs font-extrabold text-white">{tpl.title[language]}</strong>
                    <span className="text-[11.5px] text-slate-300">{tpl.desc[language]}</span>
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
            taskPrompt={activeTpl.desc[language]}
            autoRunOnMount
          />
        </div>
      )}

      {/* ── VIEW 4: ACHIEVEMENTS & RANKS ── */}
      {view === 'ranks' && (
        <div className="space-y-5">
          <section className="py-world">
            <h2 className="py-world-title flex items-center gap-2">
              <Award size={18} className="text-amber-300" />
              <span>{tr('Бағдарламашы рангтары', 'Карьерная лестница Python-разработчика')}</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {DEV_RANKS.map((r) => {
                const reached = progress.xp >= r.minXp;
                return (
                  <div
                    key={r.id}
                    className="py-hud-card"
                    style={{
                      borderColor: reached ? r.color : undefined,
                      opacity: reached ? 1 : 0.65,
                    }}
                  >
                    <div className="text-2xl">{r.icon}</div>
                    <strong className="text-sm font-extrabold" style={{ color: r.color }}>
                      {r.title[language]}
                    </strong>
                    <span className="text-xs text-slate-400">
                      {r.minXp} XP · {reached ? '✓' : tr('Жету керек', 'Впереди')}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="py-world">
            <h2 className="py-world-title">{tr('Бейдждер коллекциясы', 'Коллекция достижений')}</h2>
            <div className="py-lesson-grid">
              {PYTHON_BADGES.map((b) => {
                const unlocked = progress.badges.includes(b.id);
                return (
                  <div key={b.id} className="py-lesson-card" data-done={unlocked || undefined} style={{ cursor: 'default', opacity: unlocked ? 1 : 0.58 }}>
                    <div className="flex items-center justify-between">
                      <span className="text-2xl">{b.icon}</span>
                      <span className={unlocked ? 'py-badge py-badge--done' : 'py-badge py-badge--pro'}>
                        {unlocked ? tr('Ашылды', 'Получен') : tr('Жабық', 'Закрыт')}
                      </span>
                    </div>
                    <strong className="text-sm font-extrabold text-white">{b.title[language]}</strong>
                    <p className="m-0 text-xs text-slate-300">{b.desc[language]}</p>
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
