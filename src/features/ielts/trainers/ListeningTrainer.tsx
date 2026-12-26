import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Play, RotateCcw, Square, X } from 'lucide-react';
import { formatBand, LISTENING_BANDS, scoreToBand } from '../band';
import { isAccepted } from '../data/build';
import { LISTENING_SETS } from '../data/listening';
import { RU_QUESTION, ruForm, useIeltsLang } from '../i18n';
import { loadEnglishVoices, speakLines, type SpeakHandle } from '../speech';
import type { ListeningQuestion, ListeningSet } from '../types';
import { ChoiceOptions, FreeChip, LockChip, TopBar } from '../ui';
import type { TrainerProps } from './shared';
import { PaidItem } from '../PaidItem';

const isRight = (question: ListeningQuestion, value: string | number | undefined) => {
  if (value === undefined || value === '') return false;
  if (question.kind === 'mcq') return value === question.answer;
  return typeof value === 'string' && isAccepted(value, question.accept);
};

const WAVE = Array.from({ length: 28 }, (_, index) => index);

function ListeningSession({ set, progress, update, onExit }: { set: ListeningSet; onExit: () => void } & Pick<TrainerProps, 'progress' | 'update'>) {
  const { t } = useIeltsLang();
  const [answers, setAnswers] = useState<Record<string, string | number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [line, setLine] = useState(-1);
  const [plays, setPlays] = useState(0);
  const [slow, setSlow] = useState(false);
  const [voice, setVoice] = useState<'checking' | 'ok' | 'none'>('checking');
  const [scriptOpen, setScriptOpen] = useState(false);
  const handle = useRef<SpeakHandle | null>(null);

  useEffect(() => {
    let alive = true;
    loadEnglishVoices().then((voices) => {
      if (alive) setVoice(voices.length ? 'ok' : 'none');
    });
    return () => {
      alive = false;
      handle.current?.cancel();
    };
  }, []);

  const right = useMemo(() => set.questions.filter((q) => isRight(q, answers[q.id])).length, [set, answers]);
  const filled = set.questions.filter((q) => answers[q.id] !== undefined && answers[q.id] !== '').length;
  const band = scoreToBand(right, set.questions.length, LISTENING_BANDS);
  const best = progress.listening[set.id];
  const showScript = submitted || scriptOpen;

  const put = (id: string, value: string | number) => !submitted && setAnswers((current) => ({ ...current, [id]: value }));

  const start = () => {
    setPlaying(true);
    setLine(0);
    handle.current = speakLines(set.lines, {
      rate: slow ? 0.8 : 0.95,
      onLine: setLine,
      onEnd: (completed) => {
        setPlaying(false);
        setLine(-1);
        if (completed) setPlays((count) => count + 1);
      },
    });
  };

  const stop = () => handle.current?.cancel();

  const submit = () => {
    stop();
    setSubmitted(true);
    update((current) => {
      const previous = current.listening[set.id];
      return {
        ...current,
        xp: current.xp + right * 2,
        listening: {
          ...current.listening,
          [set.id]: { best: Math.max(previous?.best ?? 0, right), total: set.questions.length, at: new Date().toISOString() },
        },
      };
    });
  };

  return (
    <div className="il-view">
      <TopBar onBack={() => { stop(); onExit(); }} label={t(['Все записи', 'Барлық жазба'])}>
        <span className="il-chip il-chip--paper">Section {set.section}</span>
      </TopBar>

      <div className="il-stack">
        <h1 className="il-h2" lang="en">{set.title}</h1>
        <p className="il-muted">{t(set.context)}</p>
      </div>

      {submitted && (
        <section className="il-paper il-step" data-tone={right / set.questions.length >= 0.7 ? 'green' : 'yellow'}>
          <div className="il-row" style={{ gap: 22 }}>
            <div className="il-score" data-tone={right / set.questions.length >= 0.7 ? 'green' : 'yellow'}>
              <span>
                {right}/{set.questions.length}
                <small>≈ band {formatBand(band)}</small>
              </span>
            </div>
            <div className="il-stack" style={{ flex: 1, minWidth: 220 }}>
              <h2 className="il-card-title">{t(['Разбери ошибки по расшифровке', 'Қателерді мәтін бойынша талда'])}</h2>
              <p className="il-muted">
                {t([
                  `Прослушиваний: ${plays}. На экзамене запись звучит один раз. Оценка band — ориентир для этой точности на 40 вопросах.`,
                  `Тыңдау саны: ${plays}. Емтиханда жазба бір рет қана ойнатылады. Band бағасы — осы дәлдіктің 40 сұрақтағы бағдары.`,
                ])}
              </p>
            </div>
          </div>
        </section>
      )}

      <section className="il-paper il-audio" data-tone="pink">
        {voice === 'none' ? (
          <div className="il-note">
            {t([
              'На этом устройстве нет английского голоса, поэтому запись нельзя воспроизвести. Открой расшифровку ниже и читай её один раз, как будто слушаешь, либо открой курс в Chrome на компьютере.',
              'Бұл құрылғыда ағылшынша дауыс жоқ, сондықтан жазбаны ойнату мүмкін емес. Төмендегі мәтінді ашып, тыңдап тұрғандай бір рет оқы немесе курсты компьютердегі Chrome-да аш.',
            ])}
          </div>
        ) : (
          <>
            <div className="il-wave" data-on={playing} aria-hidden="true">
              {WAVE.map((index) => <i key={index} style={{ ['--i' as string]: index }} />)}
            </div>
            <div className="il-bar" data-tone="pink" aria-hidden="true">
              <i style={{ width: `${playing ? ((line + 1) / set.lines.length) * 100 : 0}%` }} />
            </div>
            <div className="il-between">
              <div className="il-btn-row">
                {!playing ? (
                  <button type="button" className="b-btn" onClick={start} disabled={voice !== 'ok' || submitted}>
                    <Play size={18} aria-hidden="true" /> {plays === 0 ? t(['Включить запись', 'Жазбаны қосу']) : t(['Слушать ещё раз', 'Тағы тыңдау'])}
                  </button>
                ) : (
                  <button type="button" className="b-btn b-btn--ink" onClick={stop}>
                    <Square size={16} aria-hidden="true" /> {t(['Остановить', 'Тоқтату'])}
                  </button>
                )}
                <button type="button" className="b-btn b-btn--ghost b-btn--sm" aria-pressed={slow} disabled={playing} onClick={() => setSlow((value) => !value)}>
                  {slow ? t(['Скорость: медленно', 'Жылдамдық: баяу']) : t(['Скорость: обычная', 'Жылдамдық: қалыпты'])}
                </button>
              </div>
              <span className="il-muted">
                {plays === 0
                  ? t(['Сначала прочитай вопросы — как на экзамене.', 'Алдымен сұрақтарды оқы — емтихандағыдай.'])
                  : t([`Прослушано раз: ${plays}`, `Тыңдалған саны: ${plays}`])}
              </span>
            </div>
          </>
        )}
      </section>

      <div className="il-grid-2 il-grid-2--top">
        <div className="il-stack">
          <p className="il-note" lang="en">{set.instruction}</p>
          {set.questions.map((question, index) => {
            const value = answers[question.id];
            const ok = isRight(question, value);
            return (
              <div className="il-q" key={question.id} data-result={submitted ? (ok ? 'right' : 'wrong') : undefined}>
                <span className="il-q-num">{index + 1}</span>
                <p className="il-q-text" lang="en">{question.kind === 'mcq' ? question.question : question.label}</p>
                {question.kind === 'mcq' ? (
                  <ChoiceOptions
                    options={question.options}
                    picked={typeof value === 'number' ? value : null}
                    answer={question.answer}
                    revealed={submitted}
                    onPick={(choice) => put(question.id, choice)}
                    t={t}
                  />
                ) : (
                  <input
                    className="il-input il-input--sm"
                    lang="en"
                    autoComplete="off"
                    autoCapitalize="off"
                    spellCheck={false}
                    readOnly={submitted}
                    data-state={submitted ? (ok ? 'right' : 'wrong') : undefined}
                    value={typeof value === 'string' ? value : ''}
                    aria-label={`${t(['Ответ на вопрос', 'Сұраққа жауап'])} ${index + 1}`}
                    onChange={(event) => put(question.id, event.target.value)}
                  />
                )}
                {submitted && (
                  <p className="il-q-why">
                    {ok ? <Check size={15} aria-hidden="true" style={{ verticalAlign: -2, color: 'var(--b-green-fg)' }} /> : <X size={15} aria-hidden="true" style={{ verticalAlign: -2, color: 'var(--b-coral-fg)' }} />}{' '}
                    {!ok && question.kind === 'gap' && (
                      <>
                        {t(['Ответ:', 'Жауап:'])} <b lang="en">{question.accept[0]}</b>.{' '}
                      </>
                    )}
                    {t(question.why)}
                  </p>
                )}
              </div>
            );
          })}

          {!submitted ? (
            <div className="il-stack">
              <button type="button" className="b-btn" onClick={submit} disabled={filled === 0}>
                {t(['Проверить ответы', 'Жауаптарды тексеру'])} · {filled}/{set.questions.length}
              </button>
              {best && <p className="il-muted">{t(['Лучший результат:', 'Үздік нәтиже:'])} {best.best}/{best.total}</p>}
            </div>
          ) : (
            <div className="il-btn-row">
              <button type="button" className="b-btn b-btn--paper" onClick={onExit}>{t(['К списку записей', 'Жазбалар тізіміне'])}</button>
              <button type="button" className="b-btn b-btn--ghost" onClick={() => { setAnswers({}); setSubmitted(false); setPlays(0); setScriptOpen(false); }}>
                <RotateCcw size={16} aria-hidden="true" /> {t(['Пройти заново', 'Қайта өту'])}
              </button>
            </div>
          )}
        </div>

        <div className="il-sheet il-stack">
          <div className="il-between">
            <h2 className="il-h3">{t(['Расшифровка', 'Жазба мәтіні'])}</h2>
            {!submitted && (
              <button type="button" className="il-link" onClick={() => setScriptOpen((value) => !value)}>
                {scriptOpen ? t(['Скрыть', 'Жасыру']) : t(['Открыть', 'Ашу'])}
              </button>
            )}
          </div>
          {showScript ? (
            <div className="il-script" lang="en">
              {set.lines.map((item, index) => (
                <p key={index} style={playing && index === line ? { color: 'var(--b-yellow-fg)' } : undefined}>
                  <b>{item.who === 'N' ? '—' : item.who}</b>
                  <span>{item.text}</span>
                </p>
              ))}
            </div>
          ) : (
            <p className="il-muted">
              {t([
                'Расшифровка откроется после проверки. Не подглядывай до ответа: на экзамене текста нет.',
                'Мәтін тексергеннен кейін ашылады. Жауап бергенше қарама: емтиханда мәтін болмайды.',
              ])}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export function ListeningTrainer({ access, progress, update, onBack, onLocked }: TrainerProps) {
  const { t } = useIeltsLang();
  const [active, setActive] = useState<ListeningSet | null>(null);

  if (active) return (
    <PaidItem key={active.id} pack="listening" item={active} onBack={() => setActive(null)} onLocked={onLocked}>
      {(full) => <ListeningSession set={full} progress={progress} update={update} onExit={() => setActive(null)} />}
    </PaidItem>
  );

  return (
    <div className="il-view">
      <TopBar onBack={onBack} label="IELTS" />
      <div className="il-stack">
        <h1 className="il-h2">Listening</h1>
        <p className="il-lead">
          {t([
            'Четыре записи по образцу четырёх секций экзамена: форма, монолог, обсуждение и лекция. В каждой спрятаны типичные ловушки.',
            'Емтиханның төрт секциясының үлгісімен жасалған төрт жазба: форма, монолог, талқылау және лекция. Әрқайсысында типтік тұзақтар жасырылған.',
          ])}
        </p>
      </div>
      <div className="il-setlist">
        {LISTENING_SETS.map((set) => {
          const open = access || !!set.free;
          const result = progress.listening[set.id];
          return (
            <button key={set.id} type="button" className="il-set" data-tone="pink" onClick={() => (open ? setActive(set) : onLocked())}>
              <div className="il-row">
                {set.free ? <FreeChip t={t} /> : !access && <LockChip t={t} />}
                <span className="il-chip">Section {set.section}</span>
              </div>
              <strong lang="en">{set.title}</strong>
              <span className="il-muted">
                {t(set.context)} · {set.questions.length} {t([ruForm(set.questions.length, RU_QUESTION), 'сұрақ'])}
                {result ? ` · ${t(['лучший', 'үздік'])} ${result.best}/${result.total}` : ''}
              </span>
            </button>
          );
        })}
      </div>
      <p className="il-note">
        {t([
          'Записи озвучивает английский голос твоего устройства, поэтому они работают без загрузки файлов. Живую речь с разными акцентами дополнительно тренируй по официальным материалам IELTS.',
          'Жазбаларды құрылғыңдағы ағылшынша дауыс оқиды, сондықтан олар файл жүктеусіз жұмыс істейді. Әртүрлі акценттегі тірі сөйлеуді қосымша IELTS ресми материалдарымен жаттықтыр.',
        ])}
      </p>
    </div>
  );
}
