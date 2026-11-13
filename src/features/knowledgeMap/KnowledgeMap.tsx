import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ChevronRight, Dumbbell, Lightbulb, X } from 'lucide-react';
import { LEVELS, MID_FROM, MIN_ANSWERS, STRONG_FROM, SUBJECT_ACCENT, nextStep, type Level, type NextStep, type SubjectView, type TopicView } from './data';
import './knowledgeMap.css';

type Lang = 'kk' | 'ru';
type T = (kk: string, ru: string) => string;

/** Subjects that also have a drill in «Тренажер». */
const TRAINER = new Set(['history', 'math_literacy']);

const LEVEL_TEXT: Record<Level, [string, string]> = {
  weak: ['Әлсіз', 'Слабая'],
  mid: ['Орташа', 'Средняя'],
  strong: ['Мықты', 'Сильная'],
  started: ['Басталды', 'Начата'],
  new: ['Басталмаған', 'Не начата'],
};
const accent = (s: SubjectView) => ({ '--a': SUBJECT_ACCENT[s.meta.color] }) as React.CSSProperties;

export interface KnowledgeMapProps {
  language: Lang;
  subjects: SubjectView[];
  /** Subject whose lessons are still loading (their counts appear a moment later). */
  loading: string | null;
  selected: string | null;
  onSelect: (subjectId: string | null) => void;
  onOpenTopic: (subjectId: string, topicId: string) => void;
  onTrainer: () => void;
}

export function KnowledgeMap({ language, subjects, loading, selected, onSelect, onOpenTopic, onTrainer }: KnowledgeMapProps) {
  const t: T = (kk, ru) => (language === 'ru' ? ru : kk);
  const [sheet, setSheet] = useState<{ subjectId: string; topicId: string } | null>(null);
  const subject = subjects.find((s) => s.meta.id === selected) ?? null;
  const sheetSubject = sheet ? subjects.find((s) => s.meta.id === sheet.subjectId) : undefined;
  const sheetTopic = sheetSubject?.topics.find((x) => x.id === sheet?.topicId);
  const go = (subjectId: string, topicId: string) => { setSheet(null); onOpenTopic(subjectId, topicId); };

  useEffect(() => { window.scrollTo({ top: 0 }); }, [selected]);

  return (
    <div className="km" lang={language}>
      {subject
        ? <SubjectScreen t={t} language={language} subject={subject} loading={loading === subject.meta.id}
            onBack={() => onSelect(null)} onTopic={(topic) => setSheet({ subjectId: subject.meta.id, topicId: topic.id })} onGo={go} onTrainer={onTrainer} />
        : <Overview t={t} language={language} subjects={subjects} onSelect={onSelect} onGo={go} onTrainer={onTrainer} />}
      {sheetSubject && sheetTopic && (
        <TopicSheet t={t} language={language} subject={sheetSubject} topic={sheetTopic} onClose={() => setSheet(null)} onGo={go} onTrainer={onTrainer} />
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ overview */

function Overview({ t, language, subjects, onSelect, onGo, onTrainer }: {
  t: T; language: Lang; subjects: SubjectView[];
  onSelect: (id: string) => void; onGo: (s: string, topic: string) => void; onTrainer: () => void;
}) {
  const total = subjects.reduce((n, s) => n + s.topics.length, 0);
  const counts = Object.fromEntries(LEVELS.map((l) => [l, subjects.reduce((n, s) => n + s.counts[l], 0)])) as Record<Level, number>;
  const empty = counts.new === total;
  const next = nextStep(subjects);
  return (
    <>
      <header className="km-hero">
        <span className="km-kicker">{t(`ҰБТ 2026 · ${subjects.length} пән · ${total} тақырып`, `ЕНТ 2026 · ${subjects.length} предметов · ${total} тем`)}</span>
        <h1>{t('Білім картасы', 'Карта знаний')}</h1>
        <p>{t('Әр шаршы — ҰБТ-ның бір тақырыбы. Түсі сенің тест жауаптарыңнан шығады: қай жерде мықтысың және нені қайталау керек.',
          'Каждый квадрат — одна тема ЕНТ. Цвет считается по твоим ответам в тестах: где ты сильный и что пора повторить.')}</p>
        <Totals t={t} language={language} counts={counts} />
      </header>

      {next && <NextCard t={t} language={language} next={next} empty={empty} onGo={onGo} onTrainer={onTrainer} />}

      <Guide t={t} />

      <section className="km-block" aria-labelledby="km-subjects-title">
        <div className="km-block-head">
          <h2 id="km-subjects-title" className="km-h2">{t('Пәндер', 'Предметы')}</h2>
          <Legend t={t} language={language} />
        </div>
        <div className="km-subjects">
          {subjects.map((s, i) => {
            const touched = s.topics.length - s.counts.new;
            return (
              <button key={s.meta.id} type="button" className="km-subject" style={{ ...accent(s), '--i': Math.min(i, 12) } as React.CSSProperties}
                onClick={() => onSelect(s.meta.id)}>
                <span className="km-subject-top">
                  <span className="km-orb" aria-hidden="true">{s.meta.emoji}</span>
                  <span className="km-subject-name">
                    <strong>{language === 'ru' ? s.meta.ru : s.meta.kk}</strong>
                    <small>
                      {s.meta.mandatory && <span className="km-tag">{t('Міндетті', 'Обязат.')}</span>}
                      {!s.topics.length ? t('Тақырыптар әлі жоқ', 'Тем пока нет')
                        : touched ? t(`Басталды: ${touched}/${s.topics.length} тақырып`, `Начато: ${touched}/${s.topics.length} тем`)
                        : t(`${s.topics.length} тақырып`, `${s.topics.length} тем`)}
                    </small>
                  </span>
                  <ChevronRight className="km-go" size={20} aria-hidden="true" />
                </span>
                <span className="km-mosaic" aria-hidden="true">
                  {s.topics.map((tp) => <i key={tp.id} data-level={tp.level} />)}
                </span>
                {(s.counts.weak + s.counts.mid + s.counts.strong) > 0 && (
                  <span className="km-subject-sum">
                    {s.counts.weak > 0 && <b data-level="weak">{s.counts.weak} {t('әлсіз', 'слаб.')}</b>}
                    {s.counts.mid > 0 && <b data-level="mid">{s.counts.mid} {t('орташа', 'средн.')}</b>}
                    {s.counts.strong > 0 && <b data-level="strong">{s.counts.strong} {t('мықты', 'сильн.')}</b>}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </section>
      <Footnote t={t} />
    </>
  );
}

function Totals({ t, language, counts }: { t: T; language: Lang; counts: Record<Level, number> }) {
  return (
    <dl className="km-totals" aria-label={t('Тақырыптар саны', 'Количество тем')}>
      {LEVELS.filter((l) => l !== 'new').map((l) => (
        <div key={l} data-level={l}><dt>{LEVEL_TEXT[l][language === 'ru' ? 1 : 0]}</dt><dd>{counts[l]}</dd></div>
      ))}
    </dl>
  );
}

const GUIDE_KEY = 'ubt-kmap-guide-seen';
function Guide({ t }: { t: T }) {
  const [open, setOpen] = useState(() => { try { return localStorage.getItem(GUIDE_KEY) !== '1'; } catch { return true; } });
  const close = () => { setOpen(false); try { localStorage.setItem(GUIDE_KEY, '1'); } catch { /* shown again next time */ } };
  if (!open) {
    return (
      <button type="button" className="km-guide-open" onClick={() => setOpen(true)}>
        <Lightbulb size={16} aria-hidden="true" />{t('Карта қалай жұмыс істейді?', 'Как работает карта?')}
      </button>
    );
  }
  return (
    <section className="km-guide" aria-labelledby="km-guide-title">
      <div className="km-guide-head">
        <Lightbulb size={20} aria-hidden="true" />
        <h2 id="km-guide-title">{t('Карта қалай жұмыс істейді', 'Как работает карта')}</h2>
      </div>
      <ol>
        <li>{t('«Пәндер» бөлімінде сабақ өт немесе тест тапсыр — тақырып картада боялады.', 'Проходи уроки и тесты в «Пәндер» — тема окрасится на карте.')}</li>
        <li>{t(`${MIN_ANSWERS} тест жауабынан кейін түс шығады: жасыл — ${STRONG_FROM}%-дан көп дұрыс, сары — ${MID_FROM}–${STRONG_FROM - 1}%, қызыл — ${MID_FROM}%-дан аз.`,
          `После ${MIN_ANSWERS} ответов в тестах появляется цвет: зелёный — от ${STRONG_FROM}% верных, жёлтый — ${MID_FROM}–${STRONG_FROM - 1}%, красный — меньше ${MID_FROM}%.`)}</li>
        <li>{t('«Келесі қадам» ең әлсіз тақырыптың сабағына апарады.', '«Следующий шаг» ведёт к уроку самой слабой темы.')}</li>
      </ol>
      <button type="button" className="km-btn km-btn--line" onClick={close}>{t('Түсіндім', 'Понятно')}</button>
    </section>
  );
}

function Legend({ t, language }: { t: T; language: Lang }) {
  return (
    <ul className="km-legend" aria-label={t('Түстер', 'Цвета')}>
      {LEVELS.map((l) => <li key={l} data-level={l}><i aria-hidden="true" />{LEVEL_TEXT[l][language === 'ru' ? 1 : 0]}</li>)}
    </ul>
  );
}

function Footnote({ t }: { t: T }) {
  return (
    <p className="km-foot">
      {t('Прогресс осы құрылғыда сақталады. Тақырыптар ҰБТ 2026 ресми спецификациясынан алынған. Түс соңғы 20 тест жауабынан есептеледі.',
        'Прогресс хранится на этом устройстве. Темы взяты из официальной спецификации ЕНТ 2026. Цвет считается по последним 20 ответам в тестах.')}
    </p>
  );
}

/* ------------------------------------------------------------------ next step */

function nextText(t: T, n: NextStep, empty: boolean) {
  const { right, total } = n.topic;
  switch (n.reason) {
    case 'weak': return { why: t(`Дұрыс жауап: ${right}/${total}. Бұл тақырыпты қайталау керек.`, `Верно ${right} из ${total}. Эту тему стоит повторить.`), cta: t('Әлсіз тақырыпты қайталау', 'Повторить слабую тему') };
    case 'mid': return { why: t(`Дұрыс жауап: ${right}/${total}. Тағы бір рет бекіт.`, `Верно ${right} из ${total}. Закрепи ещё раз.`), cta: t('Тақырыпты бекіту', 'Закрепить тему') };
    case 'started': return { why: t('Тақырыпты бастадың. Енді тестпен тексер, сонда түсі шығады.', 'Ты начал эту тему. Проверь себя тестом, и появится цвет.'), cta: t('Тақырыпты жалғастыру', 'Продолжить тему') };
    default: return {
      why: empty ? t('Карта әлі бос. Бірінші сабақты өтсең, ол бірден жанданады.', 'Карта пока пустая. Пройди первый урок, и она оживёт.')
        : t('Келесі басталмаған тақырып.', 'Следующая не начатая тема.'),
      cta: t('Сабақты бастау', 'Начать урок'),
    };
  }
}

function NextCard({ t, language, next, empty, onGo, onTrainer }: {
  t: T; language: Lang; next: NextStep; empty: boolean;
  onGo: (s: string, topic: string) => void; onTrainer: () => void;
}) {
  const { why, cta } = nextText(t, next, empty);
  return (
    <section className="km-next" data-reason={next.reason} aria-labelledby="km-next-title">
      <span className="km-next-label">{t('Келесі қадам', 'Следующий шаг')}</span>
      <h2 id="km-next-title">{next.topic.name}</h2>
      <p className="km-next-where">{next.subject.meta.emoji} {language === 'ru' ? next.subject.meta.ru : next.subject.meta.kk} · {next.topic.sectionName}</p>
      <p className="km-next-why">{why}</p>
      <div className="km-actions">
        <button type="button" className="km-btn km-btn--ink" onClick={() => onGo(next.subject.meta.id, next.topic.id)}>
          {cta}<ArrowRight size={18} aria-hidden="true" />
        </button>
        {TRAINER.has(next.subject.meta.id) && (
          <button type="button" className="km-btn km-btn--ink-line" onClick={onTrainer}><Dumbbell size={18} aria-hidden="true" />{t('Тренажер', 'Тренажёр')}</button>
        )}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ one subject */

function SubjectScreen({ t, language, subject, loading, onBack, onTopic, onGo, onTrainer }: {
  t: T; language: Lang; subject: SubjectView; loading: boolean;
  onBack: () => void; onTopic: (topic: TopicView) => void; onGo: (s: string, topic: string) => void; onTrainer: () => void;
}) {
  const next = nextStep([subject]);
  const touched = subject.topics.length - subject.counts.new;
  return (
    <div style={accent(subject)} className="km-subject-screen">
      <button type="button" className="km-chip" onClick={onBack}><ArrowLeft size={18} aria-hidden="true" />{t('Барлық пәндер', 'Все предметы')}</button>
      <header className="km-hero km-hero--subject">
        <div className="km-hero-row">
          <span className="km-orb km-orb--big" aria-hidden="true">{subject.meta.emoji}</span>
          <div className="km-hero-text">
            <span className="km-kicker">{subject.meta.mandatory ? t('Міндетті пән', 'Обязательный предмет') : t('Бейіндік пән', 'Профильный предмет')}</span>
            <h1>{language === 'ru' ? subject.meta.ru : subject.meta.kk}</h1>
          </div>
        </div>
        <p>{touched ? t(`Басталды: ${touched}/${subject.topics.length} тақырып. Тақырыпты бас — не істеу керегін көрсетеміз.`, `Начато ${touched} из ${subject.topics.length} тем. Нажми на тему — подскажем, что делать.`)
          : t(`${subject.topics.length} тақырып. Әзірге бәрі сұр: бірінші сабақты өтсең, карта боялады.`, `${subject.topics.length} тем. Пока всё серое: пройди первый урок, и карта окрасится.`)}</p>
        <Totals t={t} language={language} counts={subject.counts} />
      </header>

      {next && <NextCard t={t} language={language} next={next} empty={touched === 0} onGo={onGo} onTrainer={onTrainer} />}

      <Legend t={t} language={language} />

      {!subject.sections.length && <p className="km-empty">{t('Бұл пәннің тақырыптары әлі қосылмаған.', 'Темы этого предмета ещё не добавлены.')}</p>}
      {subject.sections.map((sec) => {
        const strong = sec.topics.filter((x) => x.level === 'strong').length;
        return (
          <section key={sec.id} className="km-section" aria-labelledby={`km-sec-${sec.no}`}>
            <div className="km-section-head">
              <span className="km-section-no" aria-hidden="true">{sec.no}</span>
              <div>
                <small>{t(`${sec.no}-бөлім · ${sec.topics.length} тақырып`, `Раздел ${sec.no} · ${sec.topics.length} тем`)}{strong ? t(` · ${strong} мықты`, ` · ${strong} сильн.`) : ''}</small>
                <h2 id={`km-sec-${sec.no}`}>{sec.name}</h2>
              </div>
            </div>
            <ul className="km-topics">
              {sec.topics.map((tp, i) => {
                const line = status(t, tp, loading);
                return (
                  <li key={tp.id} style={{ '--i': Math.min(i, 10) } as React.CSSProperties}>
                    <button type="button" className="km-topic" data-level={tp.level} onClick={() => onTopic(tp)} aria-haspopup="dialog"
                      aria-label={`${tp.name}. ${LEVEL_TEXT[tp.level][language === 'ru' ? 1 : 0]}. ${line}`}>
                      <span className="km-topic-no" aria-hidden="true">{tp.no}</span>
                      <span className="km-topic-text">
                        <strong>{tp.name}</strong>
                        <small>{line}</small>
                      </span>
                      {tp.accuracy !== null && <span className="km-topic-pct" aria-hidden="true">{tp.accuracy}%</span>}
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
      <Footnote t={t} />
    </div>
  );
}

function status(t: T, tp: TopicView, loading: boolean): string {
  const parts: string[] = [];
  if (tp.total) parts.push(t(`дұрыс ${tp.right}/${tp.total}`, `верно ${tp.right}/${tp.total}`));
  if (tp.lessonsDone) parts.push(tp.lessonsTotal ? t(`${tp.lessonsDone}/${tp.lessonsTotal} сабақ`, `${tp.lessonsDone}/${tp.lessonsTotal} уроков`) : t(`${tp.lessonsDone} сабақ`, `${tp.lessonsDone} уроков`));
  if (parts.length) return parts.join(' · ');
  if (loading) return '…';
  return tp.lessonsTotal === 0 ? t('Сабақтар дайындалуда', 'Уроки готовятся') : t('Әлі басталмаған', 'Ещё не начата');
}

/* ------------------------------------------------------------------ topic sheet */

// Browsers often lack Kazakh month names (they print «M11 12»), so they are spelled out here.
const KK_MONTHS = ['қаңтар', 'ақпан', 'наурыз', 'сәуір', 'мамыр', 'маусым', 'шілде', 'тамыз', 'қыркүйек', 'қазан', 'қараша', 'желтоқсан'];
function dayMonth(iso: string, language: Lang): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return language === 'ru' ? d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' }) : `${d.getDate()} ${KK_MONTHS[d.getMonth()]}`;
}

function TopicSheet({ t, language, subject, topic, onClose, onGo, onTrainer }: {
  t: T; language: Lang; subject: SubjectView; topic: TopicView;
  onClose: () => void; onGo: (s: string, topic: string) => void; onTrainer: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  // No close() on cleanup: React re-runs effects in development, and a close event would
  // drop the sheet. Unmounting removes the dialog anyway.
  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
  }, []);
  const lvl = LEVEL_TEXT[topic.level][language === 'ru' ? 1 : 0];
  const explain: Record<Level, string> = {
    strong: t(`Соңғы жауаптардың ${STRONG_FROM}%-дан көбі дұрыс. Ұмытпау үшін ара-тұра қайтала.`, `Больше ${STRONG_FROM}% последних ответов верные. Повторяй иногда, чтобы не забыть.`),
    mid: t(`Соңғы жауаптардың ${MID_FROM}–${STRONG_FROM - 1}%-ы дұрыс. Сабақты қайта қарап, тағы тест тапсыр.`, `Верно ${MID_FROM}–${STRONG_FROM - 1}% последних ответов. Пересмотри урок и пройди тест ещё раз.`),
    weak: t(`Соңғы жауаптардың ${MID_FROM}%-ынан азы дұрыс. Сабақты қайта өтіп, содан кейін тест тапсыр.`, `Верно меньше ${MID_FROM}% последних ответов. Пройди урок заново, потом тест.`),
    started: t(`Түс шығуы үшін кемінде ${MIN_ANSWERS} тест жауабы керек. Тақырып тестін тапсыр.`, `Чтобы появился цвет, нужно минимум ${MIN_ANSWERS} ответа в тестах. Пройди тест темы.`),
    new: t('Бұл тақырыпта әлі сабақ та, тест те жоқ.', 'По этой теме пока нет ни уроков, ни тестов.'),
  };
  const cta: Record<Level, string> = {
    weak: t('Тақырыпты қайталау', 'Повторить тему'), mid: t('Тақырыпты бекіту', 'Закрепить тему'),
    strong: t('Қайталау', 'Повторить'), started: t('Жалғастыру', 'Продолжить'), new: t('Сабақты бастау', 'Начать урок'),
  };
  const date = topic.lastAt ? dayMonth(topic.lastAt, language) : null;
  return (
    <dialog ref={ref} className="km-sheet" aria-labelledby="km-sheet-title" onClose={onClose}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="km-sheet-body" style={accent(subject)}>
        <span className="km-grab" aria-hidden="true" />
        <div className="km-sheet-top">
          <span className="km-kicker">{subject.meta.emoji} {language === 'ru' ? subject.meta.ru : subject.meta.kk} · {topic.sectionName}</span>
          <button type="button" className="km-x" onClick={onClose} aria-label={t('Жабу', 'Закрыть')}><X size={20} /></button>
        </div>
        <h2 id="km-sheet-title">{topic.name}</h2>
        <span className="km-pill" data-level={topic.level}>{lvl}{topic.accuracy !== null ? ` · ${topic.accuracy}%` : ''}</span>
        <dl className="km-facts">
          <div><dt>{t('Тест жауаптары', 'Ответы в тестах')}</dt><dd>{topic.total ? t(`${topic.right}/${topic.total} дұрыс`, `${topic.right}/${topic.total} верно`) : t('Әлі жоқ', 'Пока нет')}</dd></div>
          <div><dt>{t('Сабақтар', 'Уроки')}</dt><dd>{topic.lessonsTotal === null ? (topic.lessonsDone ? String(topic.lessonsDone) : '…') : topic.lessonsTotal === 0 ? t('Дайындалуда', 'Готовятся') : `${topic.lessonsDone}/${topic.lessonsTotal}`}</dd></div>
          <div><dt>{t('Соңғы рет', 'Последний раз')}</dt><dd>{date ?? '—'}</dd></div>
        </dl>
        <p className="km-explain">{explain[topic.level]}</p>
        {topic.full !== topic.name && (
          <details className="km-full">
            <summary>{t('Тақырыптың толық мазмұны (ҰБТ спецификациясы)', 'Полное содержание темы (спецификация ЕНТ)')}</summary>
            <p>{topic.full}</p>
          </details>
        )}
        <div className="km-actions">
          <button type="button" className="km-btn km-btn--accent" onClick={() => onGo(subject.meta.id, topic.id)}>
            {cta[topic.level]}<ArrowRight size={18} aria-hidden="true" />
          </button>
          {TRAINER.has(subject.meta.id) && (
            <button type="button" className="km-btn km-btn--line" onClick={onTrainer}><Dumbbell size={18} aria-hidden="true" />{t('Тренажер', 'Тренажёр')}</button>
          )}
        </div>
        <p className="km-sheet-note">{t('«Пәндер» бөлімінде ашылады: видео, минуттық сабақтар, конспект және тақырып тесті.', 'Откроется в «Пәндер»: видео, минутные уроки, конспект и тест темы.')}</p>
      </div>
    </dialog>
  );
}
