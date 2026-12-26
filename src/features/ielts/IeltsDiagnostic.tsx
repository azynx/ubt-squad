import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Volume2 } from 'lucide-react';
import { CEFR_BANDS, cefrOfBand, formatBand } from './band';
import { LESSONS } from './data/course';
import { DIAG_QUESTIONS, DIAG_STOP_AFTER_MISSES } from './data/diagnostic';
import { RU_LESSON, ruForm, useIeltsLang } from './i18n';
import { areaAccuracy, buildPlan, DIAG_AREAS, estimateBand, EXAM_WEEKS, planWeeks } from './plan';
import { loadEnglishVoices, speakText, type SpeakHandle } from './speech';
import type { Bi, DiagArea, DiagnosticResult, ExamWindow, Skill } from './types';
import { ChoiceOptions, TopBar } from './ui';

const TARGETS = [5.5, 6, 6.5, 7, 7.5, 8, 8.5];
const MINUTES = [20, 40, 60, 90];

const EXAMS: Array<[ExamWindow, Bi]> = [
  ['month', ['Меньше месяца', 'Бір айдан аз']],
  ['quarter', ['1–3 месяца', '1–3 ай']],
  ['half', ['3–6 месяцев', '3–6 ай']],
  ['later', ['Позже или не решил', 'Кейінірек немесе шешпедім']],
];

const SKILLS: Array<[Skill, string]> = [
  ['listening', 'Listening'], ['reading', 'Reading'], ['writing', 'Writing'], ['speaking', 'Speaking'],
];

const AREA_NAMES: Record<DiagArea, Bi> = {
  grammar: ['Грамматика', 'Грамматика'],
  vocab: ['Словарь', 'Сөздік қор'],
  reading: ['Reading', 'Reading'],
  listening: ['Listening', 'Listening'],
  writing: ['Writing', 'Writing'],
};

function Picker<T extends string | number>({
  label, value, options, onChange,
}: { label: string; value: T; options: Array<[T, string]>; onChange: (value: T) => void }) {
  return (
    <div className="il-stack">
      <p className="il-label">{label}</p>
      <div className="il-seg" role="group" aria-label={label}>
        {options.map(([option, text]) => (
          <button key={String(option)} type="button" aria-pressed={option === value} onClick={() => onChange(option)}>
            {text}
          </button>
        ))}
      </div>
    </div>
  );
}

export function IeltsDiagnostic({
  previous, onExit, onDone,
}: {
  previous?: DiagnosticResult;
  onExit: () => void;
  onDone: (result: DiagnosticResult) => void;
}) {
  const { t } = useIeltsLang();
  const [stage, setStage] = useState<'intro' | 'goals' | 'test' | 'result'>('intro');
  const [fromZero, setFromZero] = useState(false);
  const [target, setTarget] = useState(previous?.target ?? 6.5);
  const [exam, setExam] = useState<ExamWindow>(previous?.exam ?? 'quarter');
  const [minutes, setMinutes] = useState(previous?.minutes ?? 40);
  const [hardest, setHardest] = useState<Skill>(previous?.hardest ?? 'writing');
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [picked, setPicked] = useState<number | null>(null);
  const [plays, setPlays] = useState(0);
  const [speaking, setSpeaking] = useState(false);
  const [noVoice, setNoVoice] = useState(false);
  const [showScript, setShowScript] = useState(false);
  const misses = useRef(0);
  const speech = useRef<SpeakHandle | null>(null);
  const timer = useRef<number | undefined>(undefined);

  const question = DIAG_QUESTIONS[index];

  useEffect(
    () => () => {
      speech.current?.cancel();
      window.clearTimeout(timer.current);
    },
    [],
  );

  const result = useMemo<DiagnosticResult>(
    () => ({
      at: new Date().toISOString(),
      estimate: estimateBand(DIAG_QUESTIONS, answers),
      target,
      exam,
      minutes,
      hardest,
      areaPct: areaAccuracy(DIAG_QUESTIONS, answers),
    }),
    [answers, target, exam, minutes, hardest],
  );
  const plan = useMemo(() => buildPlan(result, LESSONS), [result]);
  const weeks = planWeeks(plan, LESSONS, minutes);
  const level = cefrOfBand(result.estimate);
  const gap = result.target - result.estimate;
  const examWeeks = EXAM_WEEKS[exam];

  const answer = (choice: number) => {
    if (picked !== null) return;
    speech.current?.cancel();
    setPicked(choice);
    misses.current = choice === question.answer ? 0 : misses.current + 1;
    const nextAnswers = { ...answers, [question.id]: choice };
    setAnswers(nextAnswers);
    timer.current = window.setTimeout(() => {
      const last = index >= DIAG_QUESTIONS.length - 1;
      if (last || misses.current >= DIAG_STOP_AFTER_MISSES) setStage('result');
      else setIndex(index + 1);
      setPicked(null);
      setPlays(0);
      setShowScript(false);
    }, 260);
  };

  const play = () => {
    if (!question.audio || speaking) return;
    setSpeaking(true);
    speech.current = speakText(question.audio, {
      onEnd: (completed) => {
        setSpeaking(false);
        if (completed) setPlays((count) => count + 1);
      },
    });
  };

  // Without an English system voice the recording is offered as text instead.
  useEffect(() => {
    if (stage !== 'test' || !question?.audio) return;
    let alive = true;
    loadEnglishVoices().then((voices) => {
      if (alive) setNoVoice(voices.length === 0);
    });
    return () => {
      alive = false;
    };
  }, [stage, question]);

  return (
    <div className="il-view">
      <TopBar onBack={onExit} label={t(['К курсу', 'Курсқа'])} />

      <div className="il-player">
        {stage === 'intro' && (
          <section className="il-paper il-step il-stack--lg" data-tone="yellow">
            <p className="b-kicker">{t(['Диагностика · 7 минут', 'Диагностика · 7 минут'])}</p>
            <h1 className="il-card-title">{t(['Узнай свою ступень от A1 до C2', 'A1-ден C2-ге дейінгі сатыңды біл'])}</h1>
            <p className="il-rich">
              {t([
                '20 вопросов идут от простых к сложным: грамматика, словарь, Reading, Listening и Writing. Если вопросы стали слишком трудными, тест закончится сам. По результату курс соберёт твой личный порядок уроков.',
                '20 сұрақ жеңілден күрделіге қарай келеді: грамматика, сөздік қор, Reading, Listening және Writing. Сұрақтар тым қиындап кетсе, тест өзі аяқталады. Нәтиже бойынша курс сабақтардың жеке ретін құрады.',
              ])}
            </p>
            <div className="il-note">
              {t([
                'Не угадывай: если не знаешь ответ, нажми «Не знаю». Так уровень определится точнее.',
                'Болжап белгілеме: жауабын білмесең, «Білмеймін» батырмасын бас. Сонда деңгей дәлірек анықталады.',
              ])}
            </div>
            <div className="il-btn-row">
              <button type="button" className="b-btn" onClick={() => { setFromZero(false); setStage('goals'); }}>
                {t(['Начать', 'Бастау'])} <ArrowRight size={18} aria-hidden="true" />
              </button>
              <button type="button" className="b-btn b-btn--ghost" onClick={() => { setFromZero(true); setAnswers({}); setStage('goals'); }}>
                {t(['Я начинаю с нуля', 'Мен нөлден бастаймын'])}
              </button>
            </div>
          </section>
        )}

        {stage === 'goals' && (
          <section className="il-sheet il-step il-stack--lg">
            <h1 className="il-card-title">{t(['Твоя цель', 'Сенің мақсатың'])}</h1>
            <Picker label={t(['Какой балл нужен', 'Қандай балл керек'])} value={target} onChange={setTarget}
              options={TARGETS.map((value): [number, string] => [value, value === 8.5 ? '8.5+' : formatBand(value)])} />
            <Picker label={t(['Когда экзамен', 'Емтихан қашан'])} value={exam} onChange={setExam}
              options={EXAMS.map(([value, text]): [ExamWindow, string] => [value, t(text)])} />
            <Picker label={t(['Сколько минут в день готов заниматься', 'Күніне неше минут дайындала аласың'])} value={minutes} onChange={setMinutes}
              options={MINUTES.map((value): [number, string] => [value, `${value} ${t(['мин', 'мин'])}`])} />
            <Picker label={t(['Что кажется самым трудным', 'Не ең қиын көрінеді'])} value={hardest} onChange={setHardest} options={SKILLS} />
            <div className="il-foot">
              <button type="button" className="il-link" onClick={() => setStage('intro')}>{t(['Назад', 'Артқа'])}</button>
              <button type="button" className="b-btn" onClick={() => { misses.current = 0; setIndex(0); setStage(fromZero ? 'result' : 'test'); }}>
                {fromZero ? t(['Собрать мой план', 'Жоспарымды құру']) : t(['К вопросам', 'Сұрақтарға'])} <ArrowRight size={18} aria-hidden="true" />
              </button>
            </div>
          </section>
        )}

        {stage === 'test' && question && (
          <>
            <div className="il-stack">
              <p className="b-kicker">
                {t(['Вопрос', 'Сұрақ'])} {index + 1} / {DIAG_QUESTIONS.length} · {t(AREA_NAMES[question.area])}
              </p>
              <div className="il-steps" aria-hidden="true">
                {DIAG_QUESTIONS.map((item, position) => (
                  <i key={item.id} data-on={position < index ? 'done' : position === index ? 'now' : undefined} />
                ))}
              </div>
            </div>
            <section className="il-sheet il-step il-stack--lg" key={question.id}>
              <p className="il-h3">{t(question.prompt)}</p>
              {question.passage && <div className="il-stim il-stim--small" lang="en">{question.passage}</div>}
              {question.audio && (
                <div className="il-stack">
                  {!noVoice && (
                    <div className="il-row">
                      <button type="button" className="b-btn b-btn--sm b-btn--paper" onClick={play} disabled={speaking || plays >= 2}>
                        <Volume2 size={18} aria-hidden="true" />
                        {speaking ? t(['Идёт запись…', 'Жазба жүріп жатыр…']) : plays === 0 ? t(['Слушать', 'Тыңдау']) : t(['Ещё раз', 'Тағы бір рет'])}
                      </button>
                      <span className="il-muted">{t(['Можно прослушать два раза', 'Екі рет тыңдауға болады'])}</span>
                    </div>
                  )}
                  {noVoice && !showScript && (
                    <div className="il-note il-note--warn">
                      {t(['На этом устройстве нет английского голоса.', 'Бұл құрылғыда ағылшынша дауыс жоқ.'])}{' '}
                      <button type="button" className="il-link" onClick={() => setShowScript(true)}>{t(['Показать текст записи', 'Жазба мәтінін көрсету'])}</button>
                    </div>
                  )}
                  {showScript && <div className="il-stim il-stim--small" lang="en">{question.audio}</div>}
                </div>
              )}
              {question.en && <div className="il-stim" lang="en">{question.en}</div>}
              <ChoiceOptions options={question.options} picked={picked} revealed={false} onPick={answer} t={t} hotkeys />
              <div>
                <button type="button" className="il-link" onClick={() => answer(-1)} disabled={picked !== null}>
                  {t(['Не знаю', 'Білмеймін'])}
                </button>
              </div>
            </section>
          </>
        )}

        {stage === 'result' && (
          <>
            <section className="il-paper il-step il-stack--lg" data-tone="green">
              <p className="b-kicker">{t(['Твой результат', 'Сенің нәтижең'])}</p>
              <div className="il-row" style={{ gap: 22 }}>
                <div className="il-score" data-tone="yellow">
                  <span>
                    {level}
                    <small>≈ band {formatBand(result.estimate)}</small>
                  </span>
                </div>
                <div className="il-stack" style={{ flex: 1, minWidth: 220 }}>
                  <h1 className="il-card-title">
                    {t(['Старт со ступени', 'Бастайтын сатың:'])} {level} → {t(['цель', 'мақсат'])} {formatBand(result.target)}
                  </h1>
                  <p className="il-muted">
                    {t([
                      `Ступень ${level} соответствует IELTS ${CEFR_BANDS[level]}. Это ориентир по короткому тесту, а не официальный балл: Speaking и письмо он не измеряет.`,
                      `${level} сатысы IELTS ${CEFR_BANDS[level]} деңгейіне сәйкес келеді. Бұл — ресми балл емес, қысқа тест бойынша бағдар: ол Speaking пен жазуды өлшемейді.`,
                    ])}
                  </p>
                </div>
              </div>

              {!fromZero && (
                <div className="il-stack">
                  {DIAG_AREAS.map((area) => (
                    <div key={area} className="il-stack" style={{ gap: 6 }}>
                      <div className="il-between">
                        <strong>{t(AREA_NAMES[area])}</strong>
                        <span className="b-num">{Math.round(result.areaPct[area] * 100)}%</span>
                      </div>
                      <div className="il-bar" data-tone={result.areaPct[area] >= 0.6 ? 'green' : result.areaPct[area] >= 0.35 ? 'yellow' : 'pink'}>
                        <i style={{ width: `${Math.max(4, result.areaPct[area] * 100)}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="il-example">
                {t([
                  `В твоём плане ${plan.length} ${ruForm(plan.length, RU_LESSON)}. При ${minutes} минутах в день пройти их вместе с практикой в тренажёрах — около ${weeks} нед. Балл растёт дольше, чем проходятся уроки: после них продолжай тренажёры и письмо с проверкой до самого экзамена.`,
                  `Жоспарыңда ${plan.length} сабақ бар. Күніне ${minutes} минут дайындалсаң, оларды тренажёрдегі практикамен бірге өтуге шамамен ${weeks} апта кетеді. Балл сабақ өтуден баяуырақ өседі: сабақтардан кейін емтиханға дейін тренажёрлар мен тексерілетін жазуды жалғастыр.`,
                ])}
              </div>

              {gap <= 0 && (
                <div className="il-note">
                  {t([
                    'Твой уровень уже около цели. Сосредоточься на формате экзамена, тренажёрах на время и Writing с проверкой.',
                    'Деңгейің мақсатқа жақын. Емтихан форматына, уақытпен орындалатын тренажёрларға және тексерілетін Writing-ке көңіл бөл.',
                  ])}
                </div>
              )}
              {gap >= 1.5 && examWeeks !== null && examWeeks <= 12 && (
                <div className="il-note">
                  {t([
                    'Разрыв между уровнем и целью большой для такого срока. План покажет кратчайший путь, но будь готов, что на эту цель понадобится больше времени, чем осталось до экзамена.',
                    'Деңгей мен мақсат арасындағы алшақтық мұндай мерзім үшін үлкен. Жоспар ең қысқа жолды көрсетеді, бірақ бұл мақсатқа емтиханға дейінгі уақыттан көбірек уақыт қажет болуы мүмкін екеніне дайын бол.',
                  ])}
                </div>
              )}

              <div className="il-btn-row">
                <button type="button" className="b-btn" onClick={() => onDone({ ...result, at: new Date().toISOString() })}>
                  {t(['Открыть мой план', 'Жоспарымды ашу'])} <ArrowRight size={18} aria-hidden="true" />
                </button>
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  );
}
