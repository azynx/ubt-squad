import React, { useEffect, useMemo, useState } from 'react';
import { ArrowDownRight, ArrowUpRight, BookOpen, Clock, Crown, X } from 'lucide-react';
import { OFFICIAL_SPECIFICATIONS } from '../../curriculum/specifications';
import { subjectMeta } from '../../data/subjects/registry';
import {
  analyse, isAnswered, isExactRight, isMultiQuestion, questionMaxPoints, scoreQuestion,
  type ExamResult, type ExamSection, type ExamState,
} from './exam';

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];
const topicName = (id: string) =>
  OFFICIAL_SPECIFICATIONS.flatMap((s) => s.sections.flatMap((x) => x.topics)).find((t) => t.id === id)?.officialName.replace(/\s+/g, ' ').trim() ?? id;
const mins = (s: number) => (s >= 60 ? `${Math.floor(s / 60)} мин ${s % 60} с` : `${s} с`);

function useCountUp(to: number, ms = 1100) {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) { setV(to); return; }
    let raf = 0; const t0 = performance.now();
    const tick = (t: number) => { const k = Math.min(1, (t - t0) / ms); setV(Math.round(to * (1 - (1 - k) ** 3))); if (k < 1) raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to, ms]);
  return v;
}

type Filter = 'wrong' | 'flag' | 'empty' | 'all';

/** The scored answer sheet: one stamped total, then what to work on next. */
export function ResultView({ r, sections, st, previous, full = true, onUpgrade, onStudy, onClose }: {
  r: ExamResult; sections: ExamSection[]; st: ExamState; previous?: ExamResult;
  /** false on the free plan: the detailed analysis is shown locked. */
  full?: boolean; onUpgrade?: () => void;
  onStudy: () => void; onClose: () => void;
}) {
  const shown = useCountUp(r.total);
  const { weak, diff, slow } = useMemo(() => analyse(sections, st), [sections, st]);
  const [filter, setFilter] = useState<Filter>('wrong');
  const all = sections.flatMap((s) => s.questions.map((q) => ({ s, q })));
  const items = all.filter(({ q }) => filter === 'all'
    ? true
    : filter === 'wrong'
      ? isAnswered(st.answers[q.id]) && !isExactRight(q, st.answers[q.id])
      : filter === 'flag'
        ? st.flags.includes(q.id)
        : !isAnswered(st.answers[q.id]));
  const delta = previous ? r.total - previous.total : null;
  const used = r.seconds ?? 0;
  const counted = Math.max(1, Object.values(st.answers).filter((v) => isAnswered(v)).length);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="ln-root ux-result-page" role="dialog" aria-modal="true" aria-label="Нәтиже">
      <div className="ux-result-inner">
        <button type="button" className="ln-x ux-result-close" onClick={onClose} aria-label="Жабу"><X /></button>

        <section className="ux-paper ux-score">
          <div className="ux-stamp" aria-label={`${r.total} балл, ${r.maxTotal}-тан`}>
            <strong>{shown}</strong><span>/ {r.maxTotal}</span>
          </div>
          <div className="ux-score-side">
            <h2>
              {r.kind === 'weekly'
                ? `№${r.testNo} сынақ тест`
                : r.kind === 'hard'
                  ? `№${r.variantNo} Күрделі ҰБТ · 2026`
                  : r.kind === 'subject'
                    ? `${subjectMeta(r.subjectId ?? '')?.kk ?? r.subjectId} · Күрделі нұсқа №${r.variantNo}`
                    : 'Пробный ҰБТ'}
            </h2>
            <p>Болжамды балл. {delta === null ? 'Бұл сенің алғашқы нәтижең.' : delta === 0 ? 'Алдыңғы нәтижеңмен бірдей.' : null}</p>
            {delta !== null && delta !== 0 && (
              <p className="ux-delta" data-up={delta > 0 || undefined}>
                {delta > 0 ? <ArrowUpRight size={18} aria-hidden="true" /> : <ArrowDownRight size={18} aria-hidden="true" />}
                Алдыңғыдан {delta > 0 ? `+${delta}` : delta} балл
              </p>
            )}
            <p className="ux-time"><Clock size={16} aria-hidden="true" /> {mins(used)} · бір жауапқа орташа {Math.round(used / counted)} с</p>
          </div>
        </section>

        <section className="ux-paper ux-subjects">
          {r.sections.map((s, i) => (
            <div key={s.subjectId} className="ux-subj" style={{ '--d': `${i * 90}ms` } as React.CSSProperties}>
              <span className="ux-subj-name">{subjectMeta(s.subjectId)?.kk ?? s.subjectId}</span>
              {s.total ? (
                <>
                  <span className="ux-subj-bar" aria-hidden="true"><i style={{ width: `${(s.points / s.maxPoints) * 100}%` }} /></span>
                  <span className="ux-subj-pts"><b>{s.points}</b>/{s.maxPoints}</span>
                  <span className="ux-subj-sub">{s.correct} дұрыс, {s.total} сұрақ</span>
                </>
              ) : <span className="ux-subj-sub">Бұл пәннің сұрақтары әлі дайындалуда</span>}
            </div>
          ))}
        </section>

        <div className="ux-locked" data-locked={!full || undefined}>
        {!full && (
          <div className="ux-lock-card">
            <Crown size={26} color="#ffc800" aria-hidden="true" />
            <strong>Толық талдау Pro-да</strong>
            <p>Әлсіз тақырыптар, деңгей бойынша дәлдік, уақыт талдауы және әр жауаптың түсіндірмесі.</p>
            <button type="button" className="ln-btn" onClick={() => { onClose(); onUpgrade?.(); }}>Pro-ны көру</button>
          </div>
        )}
        <div className="ux-locked-body" aria-hidden={!full || undefined} inert={!full}>
        <div className="ux-insights">
          <section className="ux-paper">
            <h3>Не қайталау керек</h3>
            {weak.length ? (
              <ol className="ux-weak">
                {weak.map((t) => (
                  <li key={`${t.subjectId}|${t.topicId}`}>
                    <span className="ux-weak-pct" data-low={t.right / t.total < 0.4 || undefined}>{Math.round((t.right / t.total) * 100)}%</span>
                    <span><b>{topicName(t.topicId)}</b><small>{subjectMeta(t.subjectId)?.kk} · {t.right}/{t.total}</small></span>
                  </li>
                ))}
              </ol>
            ) : <p className="ux-muted">Әлсіз тақырып табылмады. Келесі сынақта күрделірек сұрақтар күт.</p>}
            <button type="button" className="ln-btn ux-paper-btn" onClick={onStudy}><BookOpen size={18} aria-hidden="true" />Пәндерде қайталау</button>
          </section>
          <section className="ux-paper">
            <h3>Деңгей бойынша</h3>
            <div className="ux-levels">
              {(['easy', 'medium', 'hard'] as const).map((k) => {
                const [right, total] = diff[k];
                const pct = total ? Math.round((right / total) * 100) : 0;
                return (
                  <div key={k} className="ux-level">
                    <span className="ux-level-ring" style={{ '--p': pct / 100 } as React.CSSProperties}><b>{total ? `${pct}%` : '—'}</b></span>
                    <span>{k === 'easy' ? 'Жеңіл' : k === 'medium' ? 'Орта' : 'Қиын'}<small>{right}/{total}</small></span>
                  </div>
                );
              })}
            </div>
            {slow.length > 0 && (
              <>
                <h3>Ең ұзақ ойланған сұрақтар</h3>
                <ul className="ux-slow">
                  {slow.map((x) => <li key={x.id} data-right={x.right || undefined}><b>{mins(x.seconds)}</b><span>{x.text}</span></li>)}
                </ul>
              </>
            )}
          </section>
        </div>

        <section className="ux-paper ux-review-box">
          <div className="ux-review-head">
            <h3>Жауаптарды талдау</h3>
            <div className="ux-chips" role="group" aria-label="Сүзгі">
              {([['wrong', 'Қате'], ['empty', 'Бос'], ['flag', 'Белгіленген'], ['all', 'Барлығы']] as const).map(([id, label]) => (
                <button key={id} type="button" aria-pressed={filter === id} onClick={() => setFilter(id)}>{label}</button>
              ))}
            </div>
          </div>
          {items.length === 0 ? <p className="ux-muted">Бұл сүзгі бойынша сұрақ жоқ.</p> : (
            <ol className="ux-review-list">
              {items.slice(0, 150).map(({ s, q }) => {
                const mine = st.answers[q.id];
                const pts = scoreQuestion(q, mine);
                const maxPts = questionMaxPoints(q);
                return (
                  <li key={q.id}>
                    <div className="ux-review-item-meta">
                      <small>{s.name}</small>
                      {isMultiQuestion(q) && (
                        <span className="ux-review-pts" data-full={pts === maxPts || undefined} data-half={pts === 1 || undefined}>
                          {pts}/{maxPts} балл
                        </span>
                      )}
                    </div>
                    <p className="ux-review-q">{q.text}</p>
                    <div className="ux-review-opts">
                      {q.options.map((o, i) => {
                        const isRightOpt = Array.isArray(q.answer) ? q.answer.includes(i) : q.answer === i;
                        const isMineOpt = Array.isArray(mine) ? mine.includes(i) : mine === i;
                        return (
                          <span key={i} data-right={isRightOpt || undefined} data-mine={(isMineOpt && !isRightOpt) || undefined}>
                            <i>{LETTERS[i]}</i>{o}
                          </span>
                        );
                      })}
                    </div>
                    <p className="ux-muted">{q.explanation}</p>
                  </li>
                );
              })}
            </ol>
          )}
        </section>
        </div>
        </div>
      </div>
    </div>
  );
}
