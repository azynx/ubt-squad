import React, { useMemo, useState } from 'react';
import { CalendarDays, CheckCircle2, GraduationCap, Lock, MessageCircle, Play, Target, Trophy } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { subjectMeta } from '../../data/subjects/registry';
import { ExamPlayer } from './ExamPlayer';
import { SquadChat } from './SquadChat';
import { EXAM_MINUTES, PAIRS, buildExam, chance, loadResults, saveResult, score, weeklyTests, type ExamResult, type ExamSection } from './exam';
import '../subjects/learn.css';
import './unt.css';

type Tab = 'mock' | 'weekly' | 'chance' | 'chat';
const MONTHS = ['қаңтар', 'ақпан', 'наурыз', 'сәуір', 'мамыр', 'маусым', 'шілде', 'тамыз', 'қыркүйек', 'қазан', 'қараша', 'желтоқсан'];
const day = (d: Date) => `${d.getDate()} ${MONTHS[d.getMonth()]}`;
const pairName = (id: string) => PAIRS.find((p) => p.id === id)?.subjects.map((s) => subjectMeta(s)?.kk ?? s).join(' + ') ?? id;

export function UntHub() {
  const { setActiveTab } = useApp();
  const [tab, setTab] = useState<Tab>('mock');
  const [pairId, setPairId] = useState(() => { try { return localStorage.getItem('ubt-pair') || PAIRS[0].id; } catch { return PAIRS[0].id; } });
  const [run, setRun] = useState<{ title: string; kind: ExamResult['kind']; testNo?: number; sections: ExamSection[] } | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ r: ExamResult; sections: ExamSection[]; answers: Record<string, number> } | null>(null);
  const [results, setResults] = useState<ExamResult[]>(loadResults);
  const [target, setTarget] = useState(() => { try { return Number(localStorage.getItem('ubt-target')) || 100; } catch { return 100; } });

  const choosePair = (id: string) => { setPairId(id); try { localStorage.setItem('ubt-pair', id); } catch { /* not remembered */ } };
  const start = async (kind: ExamResult['kind'], testNo?: number) => {
    setLoading(true);
    const seed = kind === 'weekly' ? `weekly-${testNo}-${pairId}` : `mock-${Date.now()}`;
    const sections = await buildExam(pairId, seed);
    setLoading(false);
    setRun({ title: kind === 'weekly' ? `№${testNo} сынақ тест` : 'Пробный ҰБТ', kind, testNo, sections });
  };
  const finish = (answers: Record<string, number>) => {
    if (!run) return;
    const sec = score(run.sections, answers);
    const r: ExamResult = { id: `r${Date.now()}`, kind: run.kind, testNo: run.testNo, pairId, at: new Date().toISOString(), sections: sec,
      total: sec.reduce((n, s) => n + s.points, 0), maxTotal: sec.reduce((n, s) => n + s.maxPoints, 0) };
    saveResult(r);
    setResults(loadResults());
    setResult({ r, sections: run.sections, answers });
    setRun(null);
  };
  const weekly = useMemo(() => weeklyTests(), []);
  const totals = results.map((r) => r.total);
  const p = chance(totals, target);

  return (
    <div className="ln-root ln-page ux-page">
      <div className="ln-head">
        <div><span className="ln-kicker">Ұлттық бірыңғай тестілеу</span><h1>ҰБТ</h1></div>
        <button type="button" className="ln-btn ln-btn--ghost" onClick={() => setActiveTab('subscription')}><Trophy size={18} aria-hidden="true" />Pro жазылым</button>
      </div>
      <div className="ln-filter ux-tabbar" role="tablist" aria-label="ҰБТ бөлімдері">
        {([['mock', 'Пробный ҰБТ', GraduationCap], ['weekly', 'Сынақ тестер', CalendarDays], ['chance', 'Түсу мүмкіндігі', Target], ['chat', 'SQUAD көмекші', MessageCircle]] as const).map(([id, label, Icon]) => (
          <button key={id} type="button" role="tab" aria-pressed={tab === id} aria-selected={tab === id} onClick={() => setTab(id)}><Icon size={16} aria-hidden="true" /> {label}</button>
        ))}
      </div>

      {(tab === 'mock' || tab === 'weekly') && (
        <label className="ln-label ux-pair">Бейіндік пәндер
          <select className="ln-input" value={pairId} onChange={(e) => choosePair(e.target.value)}>
            {PAIRS.map((pp) => <option key={pp.id} value={pp.id}>{pairName(pp.id)}</option>)}
          </select>
        </label>
      )}

      {tab === 'mock' && (
        <>
          <section className="ln-card ux-hero">
            <div>
              <h2>Толық пробный ҰБТ</h2>
              <p>Тарих 20 + мат. сауаттылық 10 + оқу сауаттылығы 10 + бейіндік пәндер 40 + 40. Уақыты {EXAM_MINUTES / 60} сағат. Әр жолы сұрақтар жаңа.</p>
            </div>
            <button type="button" className="ln-btn" onClick={() => start('mock')} disabled={loading}><Play size={18} aria-hidden="true" />{loading ? 'Дайындалуда…' : 'Бастау'}</button>
          </section>
          <Results list={results.filter((r) => r.kind === 'mock')} empty="Әзірге пробный ҰБТ тапсырмадың." />
        </>
      )}

      {tab === 'weekly' && (
        <>
          {weekly.filter((w) => w.open).slice(-1).map((w) => (
            <section key={w.no} className="ln-card ux-hero">
              <div><h2>№{w.no} сынақ тест</h2><p>Осы аптаның сынағы. Сұрақтары бәрінде бірдей: нәтижеңді достарыңмен салыстыр.</p></div>
              <button type="button" className="ln-btn" onClick={() => start('weekly', w.no)} disabled={loading}><Play size={18} aria-hidden="true" />{loading ? 'Дайындалуда…' : 'Бастау'}</button>
            </section>
          ))}
          <h2 className="ux-h2"><CalendarDays size={20} aria-hidden="true" /> Апталық кесте</h2>
          <div className="ux-weeks">
            {weekly.map((w) => {
              const done = results.find((r) => r.kind === 'weekly' && r.testNo === w.no);
              return (
                <article key={w.no} className="ln-card ux-week" data-open={w.open || undefined}>
                  <div className="ux-week-head">
                    <span className="ux-week-icon">{done ? <CheckCircle2 aria-hidden="true" /> : w.open ? <Play aria-hidden="true" /> : <Lock aria-hidden="true" />}</span>
                    <strong>№{w.no} сынақ тест</strong>
                    <small>{w.no}-апта</small>
                  </div>
                  <p><CalendarDays size={15} aria-hidden="true" /> Ашылады: {day(w.opens)}</p>
                  {done ? <p className="ux-week-score">Нәтиже: {done.total}/{done.maxTotal}</p>
                    : w.open ? <button type="button" className="ln-btn ln-btn--ghost" onClick={() => start('weekly', w.no)} disabled={loading}>Бастау</button>
                    : <span className="ux-week-lock"><Lock size={14} aria-hidden="true" /> {w.days} күннен кейін ашылады</span>}
                </article>
              );
            })}
          </div>
        </>
      )}

      {tab === 'chance' && (
        <section className="ln-card ux-chance">
          <h2>Грантқа түсу мүмкіндігі</h2>
          <p className="ln-side-text">Таңдаған мамандығыңның өткен жылғы грант балын ресми дереккөзден қарап, төменге жаз. Мүмкіндік соңғы 5 сынақ нәтижеңнің орташасы мен тұрақтылығынан есептеледі. Бұл болжам, кепілдік емес.</p>
          <label className="ln-label">Мақсат балы (140-тан)
            <input className="ln-input" type="number" min={50} max={140} value={target}
              onChange={(e) => { const v = Number(e.target.value); setTarget(v); try { localStorage.setItem('ubt-target', String(v)); } catch { /* */ } }} />
          </label>
          {p === null ? (
            <p className="ln-empty"><strong>Кемінде 2 сынақ тапсыр</strong>Сонда мүмкіндігіңді есептей аламыз.</p>
          ) : (
            <div className="ux-chance-out">
              <div className="ln-ring" style={{ '--p': p / 100, '--ln-accent': p >= 70 ? '#58cc02' : p >= 40 ? '#ffc800' : '#ff4b4b' } as React.CSSProperties}>
                <div><strong>{p}%</strong><small>мүмкіндік</small></div>
              </div>
              <div>
                <p>Соңғы нәтижелер: <b>{totals.slice(0, 5).join(', ')}</b></p>
                <p>Орташа: <b>{Math.round(totals.slice(0, 5).reduce((a, b) => a + b, 0) / Math.min(5, totals.length))}</b> · мақсат: <b>{target}</b></p>
                <p className="ln-side-text">{p >= 70 ? 'Жақсы қарқын! Деңгейді ұстап тұр.' : p >= 40 ? 'Мүмкіндік бар. Әлсіз пәндерді «Пәндер» бөлімінде қайтала.' : 'Әзірге мақсатқа жету қиын. Тақырыптарды қайталап, әр апта сынақ тапсыр.'}</p>
              </div>
            </div>
          )}
        </section>
      )}

      {tab === 'chat' && <SquadChat onUpgrade={() => setActiveTab('subscription')} />}

      {run && <ExamPlayer title={run.title} sections={run.sections} minutes={EXAM_MINUTES} onFinish={finish} onClose={() => setRun(null)} />}
      {result && <ResultSheet {...result} onClose={() => setResult(null)} />}
    </div>
  );
}

function Results({ list, empty }: { list: ExamResult[]; empty: string }) {
  if (!list.length) return <p className="ln-empty"><strong>Нәтиже жоқ</strong>{empty}</p>;
  return (
    <div className="ux-results">
      <h2 className="ux-h2">Соңғы нәтижелер</h2>
      {list.slice(0, 8).map((r) => (
        <div key={r.id} className="ln-card ux-result-row">
          <strong>{r.total}<small>/{r.maxTotal}</small></strong>
          <span>{pairName(r.pairId)}<small>{new Date(r.at).toLocaleDateString('kk-KZ')}</small></span>
        </div>
      ))}
    </div>
  );
}

function ResultSheet({ r, sections, answers, onClose }: { r: ExamResult; sections: ExamSection[]; answers: Record<string, number>; onClose: () => void }) {
  const [review, setReview] = useState(false);
  const wrong = sections.flatMap((s) => s.questions.filter((q) => answers[q.id] !== q.answer).map((q) => ({ s, q })));
  return (
    <div className="ln-sheet-wrap" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="ln-sheet ux-result" role="dialog" aria-modal="true" aria-label="Нәтиже">
        <span className="ln-kicker">Нәтиже · болжамды балл</span>
        <h2 className="ux-total">{r.total}<small> / {r.maxTotal}</small></h2>
        <table className="ux-table">
          <tbody>
            {r.sections.map((s) => (
              <tr key={s.subjectId}>
                <th scope="row">{subjectMeta(s.subjectId)?.kk ?? s.subjectId}</th>
                <td>{s.total ? `${s.correct}/${s.total}` : 'сұрақ дайындалуда'}</td>
                <td><b>{s.points}</b>/{s.maxPoints}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="ln-sources">Бейіндік пәндер ресми тестте 50 балдық (40 тапсырма); біздегі сұрақтар бір жауапты, сондықтан балы 50-ге шаққанда есептелді.</p>
        <div className="ln-row">
          <button type="button" className="ln-btn" onClick={onClose}>Жабу</button>
          {wrong.length > 0 && <button type="button" className="ln-btn ln-btn--ghost" onClick={() => setReview((v) => !v)}>Қателер ({wrong.length})</button>}
        </div>
        {review && (
          <ol className="ux-review">
            {wrong.slice(0, 120).map(({ s, q }) => (
              <li key={q.id}>
                <small>{s.name}</small>
                <p>{q.text}</p>
                <p className="ux-right">Дұрыс жауап: {q.options[q.answer as number]}</p>
                <p className="ln-side-text">{q.explanation}</p>
              </li>
            ))}
          </ol>
        )}
      </div>
    </div>
  );
}
