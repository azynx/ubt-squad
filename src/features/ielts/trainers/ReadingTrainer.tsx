import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Eye, RotateCcw, Timer, X } from 'lucide-react';
import { formatBand, READING_ACADEMIC_BANDS, scoreToBand } from '../band';
import { isAccepted } from '../data/build';
import { READING_SETS } from '../data/reading';
import { RU_QUESTION, ruForm, useIeltsLang } from '../i18n';
import type { ReadingQuestion, ReadingSet } from '../types';
import { ChoiceOptions, formatClock, FreeChip, LockChip, TopBar, useElapsed } from '../ui';
import type { TrainerProps } from './shared';
import { PaidItem } from '../PaidItem';

const TFNG = ['TRUE', 'FALSE', 'NOT GIVEN'] as const;

const isRight = (question: ReadingQuestion, value: string | number | undefined) => {
  if (value === undefined || value === '') return false;
  if (question.kind === 'tfng') return value === question.answer;
  if (question.kind === 'mcq') return value === question.answer;
  return typeof value === 'string' && isAccepted(value, question.accept);
};

/** Paragraph text with the evidence fragment highlighted. */
function Paragraph({ text, evidence, index }: { text: string; evidence: string | null; index: number }) {
  const ref = useRef<HTMLElement>(null);
  const at = evidence ? text.indexOf(evidence) : -1;
  useEffect(() => {
    if (at >= 0) ref.current?.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }, [at, evidence]);
  return (
    <p>
      <b>{String.fromCharCode(65 + index)}</b>
      {at < 0 || !evidence ? text : (
        <>
          {text.slice(0, at)}
          <mark className="il-ev" ref={ref}>{evidence}</mark>
          {text.slice(at + evidence.length)}
        </>
      )}
    </p>
  );
}

function ReadingSession({ set, progress, update, onExit }: { set: ReadingSet; onExit: () => void } & Pick<TrainerProps, 'progress' | 'update'>) {
  const { t } = useIeltsLang();
  const [answers, setAnswers] = useState<Record<string, string | number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [evidence, setEvidence] = useState<string | null>(null);
  const [tab, setTab] = useState<'text' | 'q'>('text');
  const seconds = useElapsed(!submitted);
  const limit = set.minutes * 60;

  const right = useMemo(() => set.questions.filter((q) => isRight(q, answers[q.id])).length, [set, answers]);
  const filled = set.questions.filter((q) => answers[q.id] !== undefined && answers[q.id] !== '').length;
  const band = scoreToBand(right, set.questions.length, READING_ACADEMIC_BANDS);
  const best = progress.reading[set.id];

  const put = (id: string, value: string | number) => !submitted && setAnswers((current) => ({ ...current, [id]: value }));

  const submit = () => {
    setSubmitted(true);
    setTab('q');
    update((current) => {
      const previous = current.reading[set.id];
      return {
        ...current,
        xp: current.xp + right * 2,
        reading: {
          ...current.reading,
          [set.id]: { best: Math.max(previous?.best ?? 0, right), total: set.questions.length, at: new Date().toISOString() },
        },
      };
    });
  };

  const showEvidence = (fragment: string) => {
    setEvidence(fragment);
    setTab('text');
  };

  return (
    <div className="il-view">
      <TopBar onBack={onExit} label={t(['Все тексты', 'Барлық мәтін'])}>
        <span className="il-timer" data-over={!submitted && seconds > limit}>
          <Timer aria-hidden="true" /> {formatClock(seconds)} / {set.minutes}:00
        </span>
      </TopBar>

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
              <h2 className="il-card-title">{t(['Теперь главное — разбор', 'Енді ең маңыздысы — талдау'])}</h2>
              <p className="il-muted">
                {t([
                  `Оценка band — ориентир: так выглядел бы результат, если держать эту точность на всех 40 вопросах. Время: ${formatClock(seconds)}.`,
                  `Band бағасы — бағдар: осы дәлдікті барлық 40 сұрақта ұстасаң, нәтиже осындай болар еді. Уақыт: ${formatClock(seconds)}.`,
                ])}
              </p>
              <p className="il-muted">
                {t(['У каждой ошибки ниже есть объяснение и кнопка, которая покажет нужное место в тексте.', 'Төмендегі әр қатенің түсіндірмесі және мәтіндегі қажет жерді көрсететін батырмасы бар.'])}
              </p>
            </div>
          </div>
        </section>
      )}

      <div className="il-seg il-read-tabs" role="group" aria-label={t(['Текст или вопросы', 'Мәтін немесе сұрақтар'])}>
        <button type="button" aria-pressed={tab === 'text'} onClick={() => setTab('text')}>{t(['Текст', 'Мәтін'])}</button>
        <button type="button" aria-pressed={tab === 'q'} onClick={() => setTab('q')}>
          {t(['Вопросы', 'Сұрақтар'])} · {filled}/{set.questions.length}
        </button>
      </div>

      <div className="il-read" data-tab={tab}>
        <article className="il-paper il-read-text" data-tone="blue" lang="en">
          <div className="il-passage">
            <h3>{set.title}</h3>
            {set.paragraphs.map((paragraph, index) => (
              <Paragraph key={index} index={index} text={paragraph} evidence={evidence} />
            ))}
          </div>
        </article>

        <div className="il-read-qs il-stack">
          {set.questions.map((question, index) => {
            const value = answers[question.id];
            const ok = isRight(question, value);
            return (
              <div className="il-q" key={question.id} data-result={submitted ? (ok ? 'right' : 'wrong') : undefined}>
                <span className="il-q-num">
                  {index + 1} · {question.kind === 'tfng' ? 'TRUE / FALSE / NOT GIVEN' : question.kind === 'mcq' ? 'MULTIPLE CHOICE' : 'ONE WORD AND/OR A NUMBER'}
                </span>
                <p className="il-q-text" lang="en">
                  {question.kind === 'tfng' ? question.statement : question.kind === 'mcq' ? question.question : question.sentence}
                </p>
                {question.kind === 'tfng' && (
                  <div className="il-tfng">
                    {TFNG.map((option) => {
                      const state = submitted
                        ? option === question.answer ? 'right' : option === value ? 'wrong' : 'dim'
                        : option === value ? 'picked' : undefined;
                      return (
                        <button key={option} type="button" className="il-opt" data-state={state} disabled={submitted} onClick={() => put(question.id, option)}>
                          {option}
                        </button>
                      );
                    })}
                  </div>
                )}
                {question.kind === 'mcq' && (
                  <ChoiceOptions
                    options={question.options}
                    picked={typeof value === 'number' ? value : null}
                    answer={question.answer}
                    revealed={submitted}
                    onPick={(choice) => put(question.id, choice)}
                    t={t}
                  />
                )}
                {question.kind === 'gap' && (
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
                  <div className="il-stack" style={{ gap: 8 }}>
                    <p className="il-q-why">
                      {ok ? <Check size={15} aria-hidden="true" style={{ verticalAlign: -2, color: 'var(--b-green-fg)' }} /> : <X size={15} aria-hidden="true" style={{ verticalAlign: -2, color: 'var(--b-coral-fg)' }} />}{' '}
                      {!ok && question.kind === 'gap' && (
                        <>
                          {t(['Ответ:', 'Жауап:'])} <b lang="en">{question.accept[0]}</b>.{' '}
                        </>
                      )}
                      {t(question.why)}
                    </p>
                    {question.evidence && (
                      <div>
                        <button type="button" className="il-link" onClick={() => showEvidence(question.evidence!)}>
                          <Eye size={14} aria-hidden="true" style={{ verticalAlign: -2, marginRight: 6 }} />
                          {t(['Показать в тексте', 'Мәтіннен көрсету'])}
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}

          {!submitted ? (
            <div className="il-stack">
              <button type="button" className="b-btn" onClick={submit} disabled={filled === 0}>
                {t(['Проверить ответы', 'Жауаптарды тексеру'])} · {filled}/{set.questions.length}
              </button>
              {filled < set.questions.length && (
                <p className="il-muted">{t(['На экзамене не оставляй пустых ответов: штрафа за ошибку нет.', 'Емтиханда бос жауап қалдырма: қате үшін айыппұл жоқ.'])}</p>
              )}
              {best && <p className="il-muted">{t(['Лучший результат:', 'Үздік нәтиже:'])} {best.best}/{best.total}</p>}
            </div>
          ) : (
            <div className="il-btn-row">
              <button type="button" className="b-btn b-btn--paper" onClick={onExit}>{t(['К списку текстов', 'Мәтіндер тізіміне'])}</button>
              <button type="button" className="b-btn b-btn--ghost" onClick={() => { setAnswers({}); setEvidence(null); setSubmitted(false); setTab('text'); }}>
                <RotateCcw size={16} aria-hidden="true" /> {t(['Решить заново', 'Қайта шешу'])}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function ReadingTrainer({ access, progress, update, onBack, onLocked }: TrainerProps) {
  const { t } = useIeltsLang();
  const [active, setActive] = useState<ReadingSet | null>(null);

  if (active) return (
    <PaidItem key={active.id} pack="reading" item={active} onBack={() => setActive(null)} onLocked={onLocked}>
      {(full) => <ReadingSession set={full} progress={progress} update={update} onExit={() => setActive(null)} />}
    </PaidItem>
  );

  return (
    <div className="il-view">
      <TopBar onBack={onBack} label="IELTS" />
      <div className="il-stack">
        <h1 className="il-h2">Reading</h1>
        <p className="il-lead">
          {t([
            'Тексты в формате Academic с таймером. После проверки каждая ошибка объясняется, а нужное место подсвечивается в тексте.',
            'Таймері бар Academic форматындағы мәтіндер. Тексергеннен кейін әр қате түсіндіріледі, ал қажет жер мәтінде белгіленеді.',
          ])}
        </p>
      </div>
      <div className="il-setlist">
        {READING_SETS.map((set) => {
          const open = access || !!set.free;
          const result = progress.reading[set.id];
          return (
            <button key={set.id} type="button" className="il-set" data-tone="orange" onClick={() => (open ? setActive(set) : onLocked())}>
              <div className="il-row">
                {set.free ? <FreeChip t={t} /> : !access && <LockChip t={t} />}
                <span className="il-chip">{t(set.topic)}</span>
              </div>
              <strong lang="en">{set.title}</strong>
              <span className="il-muted">
                {set.questions.length} {t([ruForm(set.questions.length, RU_QUESTION), 'сұрақ'])} · {set.minutes} {t(['мин', 'мин'])}
                {result ? ` · ${t(['лучший', 'үздік'])} ${result.best}/${result.total}` : ''}
              </span>
            </button>
          );
        })}
      </div>
      <p className="il-note">
        {t([
          'Тексты короче экзаменационных, чтобы отработать стратегию за одну сессию. Полные пробные тесты решай по официальным сборникам Cambridge IELTS.',
          'Стратегияны бір сессияда жаттықтыру үшін мәтіндер емтихандағыдан қысқа. Толық сынақ тесттерін Cambridge IELTS ресми жинақтарынан шеш.',
        ])}
      </p>
    </div>
  );
}
