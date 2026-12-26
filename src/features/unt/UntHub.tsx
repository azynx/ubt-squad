import React, { useMemo, useState } from 'react';
import {
  CalendarDays, CheckCircle2, Crown, Flame, GraduationCap, HeartPulse,
  Lock, MessageCircle, Play, RotateCcw, Target,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { SUBJECTS } from '../../data/subjects/meta';
import { subjectMeta } from '../../data/subjects/registry';
import { ExamPlayer } from './ExamPlayer';
import { ResultView } from './ResultView';
import { ProGate, usePro } from './gate';
import { SquadChat } from './SquadChat';
import { recordTopicAnswers } from '../subjects/progress';
import { memeFinale } from '../memes/memeBus';
import {
  EXAM_MINUTES, HARD_VARIANTS, PAIRS, SUBJECT_VARIANT_COUNT,
  buildExam, buildHardExam, buildSubjectHardExam, chance, isExactRight,
  loadDraft, loadResults, saveDraft, saveResult, score, subjectExamSpec, weeklyTests,
  type ExamDraft, type ExamResult, type ExamSection, type ExamState,
} from './exam';
import '../subjects/learn.css';
import './unt.css';
import './sheet.css';

type Tab = 'tests' | 'hard' | 'chance' | 'pulse' | 'chat';
const PulseLab = React.lazy(() => import('./pulse/PulseLab').then((m) => ({ default: m.PulseLab })));
const MONTHS = ['қаңтар', 'ақпан', 'наурыз', 'сәуір', 'мамыр', 'маусым', 'шілде', 'тамыз', 'қыркүйек', 'қазан', 'қараша', 'желтоқсан'];
const day = (d: Date) => `${d.getDate()} ${MONTHS[d.getMonth()]}`;
const pairName = (id: string) => PAIRS.find((p) => p.id === id)?.subjects.map((s) => subjectMeta(s)?.kk ?? s).join(' + ') ?? id;

interface Run {
  title: string;
  kind: ExamResult['kind'];
  testNo?: number;
  variantNo?: number;
  subjectId?: string;
  minutes: number;
  seed: string;
  pairId: string;
  sections: ExamSection[];
  initial?: ExamState;
}

export function UntHub() {
  const { setActiveTab } = useApp();
  const [tab, setTab] = useState<Tab>('tests');
  const [pairId, setPairId] = useState(() => { try { return localStorage.getItem('ubt-pair') || PAIRS[0].id; } catch { return PAIRS[0].id; } });
  const [run, setRun] = useState<Run | null>(null);
  const [loading, setLoading] = useState<string | null>(null);
  const [result, setResult] = useState<{ r: ExamResult; sections: ExamSection[]; st: ExamState; previous?: ExamResult } | null>(null);
  const [results, setResults] = useState<ExamResult[]>(loadResults);
  const [draft, setDraft] = useState<ExamDraft | null>(loadDraft);
  const { pro } = usePro();
  const [gate, setGate] = useState<string | null>(null);
  const [target, setTarget] = useState(() => { try { return Number(localStorage.getItem('ubt-target')) || 100; } catch { return 100; } });

  const weekly = useMemo(() => weeklyTests(), []);
  const current = [...weekly].reverse().find((w) => w.open) ?? weekly[0];
  const doneCurrent = results.find((r) => r.kind === 'weekly' && r.testNo === current.no);
  const totals = results.map((r) => r.total);
  const p = chance(totals, target);

  const choosePair = (id: string) => { setPairId(id); try { localStorage.setItem('ubt-pair', id); } catch { /* not remembered */ } };

  const open = async (kind: ExamResult['kind'], testNo?: number, resume?: ExamDraft) => {
    const usePair = resume?.pairId ?? pairId;
    const useVar = resume?.variantNo;
    const useSubj = resume?.subjectId;
    const seed = resume?.seed ?? (kind === 'weekly' ? `weekly-${testNo}-${usePair}` : `mock-${Date.now()}`);
    setLoading(kind + (testNo ?? useVar ?? ''));

    if (kind === 'hard' && useVar !== undefined) {
      const sections = await buildHardExam(usePair, useVar);
      setLoading(null);
      setRun({
        title: resume?.title ?? `№${useVar} Күрделі ҰБТ · 2026`,
        kind, variantNo: useVar, minutes: resume?.minutes ?? EXAM_MINUTES, seed, pairId: usePair, sections, initial: resume,
      });
      return;
    }
    if (kind === 'subject' && useSubj && useVar !== undefined) {
      const { section, minutes } = await buildSubjectHardExam(useSubj, useVar);
      setLoading(null);
      setRun({
        title: resume?.title ?? `${subjectMeta(useSubj)?.kk ?? useSubj} · Нұсқа №${useVar}`,
        kind, variantNo: useVar, subjectId: useSubj, minutes: resume?.minutes ?? minutes, seed, pairId: usePair, sections: [section], initial: resume,
      });
      return;
    }

    const sections = await buildExam(usePair, seed);
    setLoading(null);
    setRun({
      title: resume?.title ?? (kind === 'weekly' ? `№${testNo} сынақ тест` : 'Пробный ҰБТ'),
      kind, testNo, minutes: resume?.minutes ?? EXAM_MINUTES, seed, pairId: usePair, sections, initial: resume,
    });
  };

  const openHard = async (variantNo: number) => {
    setLoading(`hard-${variantNo}`);
    const sections = await buildHardExam(pairId, variantNo);
    setLoading(null);
    setRun({
      title: `№${variantNo} Күрделі ҰБТ · 2026`,
      kind: 'hard', variantNo, minutes: EXAM_MINUTES, seed: `hard-${variantNo}-${pairId}`, pairId, sections,
    });
  };

  const openSubjectHard = async (subjectId: string, variantNo: number) => {
    setLoading(`subj-${subjectId}-${variantNo}`);
    const { section, minutes } = await buildSubjectHardExam(subjectId, variantNo);
    setLoading(null);
    setRun({
      title: `${subjectMeta(subjectId)?.kk ?? subjectId} · Нұсқа №${variantNo}`,
      kind: 'subject', variantNo, subjectId, minutes, seed: `subj-${subjectId}-${variantNo}`, pairId, sections: [section],
    });
  };

  const persist = (st: ExamState) => {
    if (!run) return;
    const d: ExamDraft = {
      ...st, seed: run.seed, pairId: run.pairId, kind: run.kind, testNo: run.testNo,
      variantNo: run.variantNo, subjectId: run.subjectId, minutes: run.minutes, title: run.title, savedAt: new Date().toISOString(),
    };
    saveDraft(d); setDraft(d);
  };

  const finish = (st: ExamState) => {
    if (!run) return;
    const sec = score(run.sections, st.answers);
    const seconds = run.minutes * 60 - Math.max(0, st.left);
    const previous = results.find((r) => r.kind === run.kind && (run.kind !== 'subject' || r.subjectId === run.subjectId));
    const r: ExamResult = {
      id: `r${Date.now()}`, kind: run.kind, testNo: run.testNo, variantNo: run.variantNo, subjectId: run.subjectId,
      pairId: run.pairId, at: new Date().toISOString(), sections: sec,
      total: sec.reduce((n, s) => n + s.points, 0), maxTotal: sec.reduce((n, s) => n + s.maxPoints, 0), seconds,
    };
    saveResult(r); saveDraft(null); setDraft(null);
    memeFinale(r.total / Math.max(1, r.maxTotal));
    // Every answered question also counts for its official topic on the knowledge map.
    recordTopicAnswers(run.sections.flatMap((s) => s.questions
      .filter((q) => st.answers[q.id] !== undefined)
      .map((q) => ({ topicId: q.topicId, ok: isExactRight(q, st.answers[q.id]) }))));
    setResults(loadResults());
    setResult({ r, sections: run.sections, st, previous });
    setRun(null);
  };

  const history = results.slice(0, 8).reverse();
  return (
    <div className="ln-root ln-page ux-page">
      <header className="ux-hub-head">
        <svg className="ux-sheet-art" viewBox="0 0 245 160" fill="none" stroke="#0b203c" strokeWidth="3" strokeLinejoin="round" aria-hidden="true">
          <g transform="rotate(-11 100 90)">
            <rect x="43" y="17" width="112" height="134" rx="12" fill="#80ebcf"/>
            <rect x="50" y="11" width="112" height="134" rx="12" fill="#fff7db"/>
            <path d="M66 33H122M66 43H96" strokeLinecap="round" strokeWidth="5"/>
            {[0,1,2,3].map(row => <g key={row}>
              {[0,1,2,3,4].map(col => <circle key={col} cx={70+18*col} cy={63+21*row} r="5.5"
                fill={col===[2,0,3,1][row]?'#2959d8':'none'} stroke="#2959d8" strokeWidth="2"/>)}
            </g>)}
          </g>
          <g transform="translate(187 25) rotate(32)">
            <rect x="-10" y="0" width="20" height="110" rx="5" fill="#ffda57"/>
            <path d="M-10 16h20V4Q10 0 6 0H-6Q-10 0-10 4Z" fill="#ff92ae"/>
            <path d="M-10 110L0 133L10 110Z" fill="#ffddbc"/>
            <path d="M0 22V105M-3 126H3"/>
          </g>
          <path d="M204 56l6 16 15 5-15 5-6 16-6-16-15-5 15-5z" fill="#ffdd60"/>
        </svg>
        <div>
          <h1>ҰБТ</h1>
          <p className="ux-format"><span>120 сұрақ</span><span>4 сағат</span></p>
          <p>Нақты форматтағы сынақтар. Нәтиже пән мен тақырып бойынша.</p>
        </div>
        <button type="button" className="ln-btn ln-btn--ghost" onClick={() => setActiveTab('subscription')}><Crown size={18} aria-hidden="true" />Pro</button>
      </header>

      {draft && !run && (
        <div className="ux-resume" role="status">
          <RotateCcw size={20} aria-hidden="true" />
          <span><b>{draft.title}</b> аяқталмай қалды · {Object.keys(draft.answers).length} жауап, {Math.ceil(draft.left / 60)} мин қалды</span>
          <button type="button" className="ln-btn" onClick={() => open(draft.kind, draft.testNo, draft)}>Жалғастыру</button>
          <button type="button" className="ln-x" onClick={() => { saveDraft(null); setDraft(null); }} aria-label="Аяқталмаған тестті өшіру">×</button>
        </div>
      )}

      <div className="ux-top">
        <article className="ux-ticket">
          <div className="ux-ticket-main">
            <span className="ux-ticket-kind">Апталық сынақ</span>
            <h2>№{current.no}</h2>
            <p>Бұл аптада бәріне бірдей сұрақтар. Нәтижеңді достарыңмен салыстыр.</p>
            <label className="ux-ticket-pair">Бейіндік пәндер
              <select value={pairId} onChange={(e) => choosePair(e.target.value)}>
                {PAIRS.map((pp) => <option key={pp.id} value={pp.id}>{pairName(pp.id)}</option>)}
              </select>
            </label>
          </div>
          <div className="ux-ticket-stub">
            {doneCurrent ? (
              <><CheckCircle2 aria-hidden="true" /><b>{doneCurrent.total}</b><small>/{doneCurrent.maxTotal} балл</small></>
            ) : (
              <button type="button" className="ux-stub-btn" onClick={() => open('weekly', current.no)} disabled={!!loading}>
                <Play aria-hidden="true" />{loading === `weekly${current.no}` ? 'Дайындалуда…' : 'Бастау'}
              </button>
            )}
            <small>{day(current.opens)} ашылды</small>
          </div>
        </article>

        <article className="ux-paper ux-history" aria-label="Соңғы нәтижелер">
          <div className="ux-history-head"><h3>Соңғы нәтижелер</h3><span>{results.length ? `ең жақсысы ${Math.max(...totals)}` : ''}</span></div>
          {history.length ? (
            <div className="ux-bubbles" role="img" aria-label={`Соңғы ${history.length} нәтиже: ${history.map((h) => h.total).join(', ')}`}>
              {history.map((h) => (
                <div key={h.id} className="ux-bubble-col" title={`${h.total}/${h.maxTotal} · ${new Date(h.at).toLocaleDateString('kk-KZ')}`}>
                  {Array.from({ length: 7 }, (_, i) => <i key={i} data-on={h.total >= (6 - i) * 20 + 1 || undefined} />)}
                  <b>{h.total}</b>
                </div>
              ))}
            </div>
          ) : <p className="ux-muted">Алғашқы сынақты тапсырсаң, мұнда әр нәтиже бланктегі белгі сияқты толады: бір дөңгелек — 20 балл.</p>}
          <div className="ux-paper-actions">
            <button type="button" className="ln-btn ln-btn--ghost ux-paper-btn" onClick={() => (pro ? open('mock') : setGate('Жаңа сұрақтармен пробный ҰБТ-ны шексіз тапсыру Pro-да. Тегін тарифте осы аптаның сынақ тесті ашық.'))} disabled={!!loading}>
              <GraduationCap size={18} aria-hidden="true" />{loading === 'mock' ? 'Дайындалуда…' : 'Пробный ҰБТ (жаңа сұрақтар)'}
            </button>
            <button type="button" className="ln-btn ux-paper-btn" onClick={() => setTab('hard')}>
              <Flame size={18} aria-hidden="true" />Күрделі нұсқалар · 2026
            </button>
          </div>
        </article>
      </div>

      <div className="ln-filter ux-tabbar" role="tablist" aria-label="ҰБТ бөлімдері">
        {([
          ['tests', 'Сынақ кестесі', CalendarDays],
          ['hard', 'Күрделі нұсқалар 2026', Flame],
          ['chance', 'Түсу мүмкіндігі', Target],
          ['pulse', 'Стресс-тест', HeartPulse],
          ['chat', 'SQUAD көмекші', MessageCircle],
        ] as const).map(([id, label, Icon]) => (
          <button key={id} type="button" role="tab" aria-selected={tab === id} aria-pressed={tab === id} onClick={() => setTab(id)}><Icon size={16} aria-hidden="true" /> {label}</button>
        ))}
      </div>

      {tab === 'tests' && (
        <ol className="ux-stubs">
          {weekly.map((w) => {
            const done = results.find((r) => r.kind === 'weekly' && r.testNo === w.no);
            return (
              <li key={w.no} className="ux-stub" data-open={w.open || undefined} data-done={!!done || undefined}>
                <b>№{w.no}</b>
                <span>{done ? `${done.total}/${done.maxTotal}` : w.open ? 'ашық' : `${w.days} күннен кейін`}</span>
                <small>{day(w.opens)}</small>
                {w.open && !done && <button type="button" onClick={() => (pro || w.no === current.no ? open('weekly', w.no) : setGate(`Өткен апталардың сынақтары (мұрағат) Pro-да ашық. Тегін тарифте осы аптаның №${current.no} сынағы ашық.`))} disabled={!!loading} aria-label={`№${w.no} сынақты бастау`}><Play size={14} aria-hidden="true" /></button>}
                {!w.open && <Lock size={14} aria-hidden="true" className="ux-stub-lock" />}
              </li>
            );
          })}
        </ol>
      )}

      {tab === 'hard' && (
        <div className="ux-hard-wrap">
          <section className="ux-paper ux-hard-head">
            <div>
              <h2>Нағыз ҰТО-2026 күрделі нұсқалары (120 сұрақ · 140 балл)</h2>
              <p className="ux-muted">Бейіндік пәндердің соңғы 31–40 тапсырмалары — 2 баллдық көпжауапты сұрақтар (1 қате = 1 балл, толық дұрыс = 2 балл).</p>
            </div>
            <label className="ux-ticket-pair">Бейіндік пәндер жұбы
              <select value={pairId} onChange={(e) => choosePair(e.target.value)}>
                {PAIRS.map((pp) => <option key={pp.id} value={pp.id}>{pairName(pp.id)}</option>)}
              </select>
            </label>
          </section>

          <div className="ux-hard-grid">
            {HARD_VARIANTS.map((v) => {
              const unlocked = !!v.free || pro;
              const best = results
                .filter((r) => r.kind === 'hard' && r.variantNo === v.no && r.pairId === pairId)
                .reduce((m, r) => Math.max(m, r.total), -1);
              return (
                <article key={v.no} className="ux-hard-card" data-free={v.free || undefined}>
                  <div className="ux-hard-top">
                    <span className="ux-hard-code">{v.code}</span>
                    <span className="ux-hard-tag">{v.free ? 'Тегін' : v.tag}</span>
                  </div>
                  <h3>{v.title}</h3>
                  <p>{v.subtitle}</p>
                  <div className="ux-hard-foot">
                    <span>120 сұрақ · 140 балл{best >= 0 ? ` · Үздік: ${best}` : ''}</span>
                    <button
                      type="button"
                      className="ln-btn"
                      disabled={!!loading}
                      onClick={() => (unlocked ? openHard(v.no) : setGate(`«${v.title}» және барлық күрделі ҰТО-2026 нұсқалары Pro-да ашық. Тегін тарифте №101–№103 нұсқалары толық қолжетімді.`))}
                    >
                      {!unlocked && <Lock size={14} aria-hidden="true" />}
                      {loading === `hard-${v.no}` ? 'Жүктелуде…' : 'Бастау'}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          <section className="ux-subj-bank-head">
            <h2>Барлық 16 пән бойынша күрделі сынақтар</h2>
            <p className="ux-stub-sub">Әр пәннен 3 күрделі нұсқа (№1 тегін барлығына ашық). 13 бейіндік пәнде 2 баллдық көпжауапты блок қосылған.</p>
          </section>

          <div className="ux-subj-grid">
            {SUBJECTS.map((subj) => {
              const spec = subjectExamSpec(subj.id);
              const totalQ = spec.single + spec.multi;
              return (
                <article key={subj.id} className="ux-subj-card">
                  <div className="ux-subj-card-top">
                    <span className="ux-subj-emoji" aria-hidden="true">{subj.emoji}</span>
                    <div>
                      <strong>{subj.kk}</strong>
                      <small>
                        {totalQ} сұрақ · {spec.maxPoints} балл · {spec.minutes} мин
                        {spec.multi > 0 ? ' · Көпжауапты (2 балл)' : ' · Міндетті пән'}
                      </small>
                    </div>
                  </div>
                  <div className="ux-subj-vars">
                    {Array.from({ length: SUBJECT_VARIANT_COUNT }, (_, idx) => {
                      const vNo = idx + 1;
                      const unlocked = vNo === 1 || pro;
                      const bestSubj = results
                        .filter((r) => r.kind === 'subject' && r.subjectId === subj.id && r.variantNo === vNo)
                        .reduce((m, r) => Math.max(m, r.total), -1);
                      return (
                        <button
                          key={vNo}
                          type="button"
                          className="ux-var-btn"
                          data-done={bestSubj >= 0 || undefined}
                          disabled={!!loading}
                          onClick={() => (unlocked ? openSubjectHard(subj.id, vNo) : setGate(`«${subj.kk} · Күрделі нұсқа №${vNo}» Pro тарифінде ашылады. Барлық 16 пәннің №1 нұсқасы тегін.`))}
                        >
                          {!unlocked && <Lock size={12} aria-hidden="true" />}
                          <span>{loading === `subj-${subj.id}-${vNo}` ? '…' : `Нұсқа №${vNo}`}</span>
                          {bestSubj >= 0 && <small>{bestSubj}/{spec.maxPoints}</small>}
                        </button>
                      );
                    })}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {tab === 'chance' && !pro && (
        <section className="ln-card ux-chance">
          <h2>Грантқа түсу мүмкіндігі</h2>
          <p className="ln-side-text">Мақсат балыңа жету мүмкіндігін сынақ нәтижелерің бойынша есептейміз. Бұл Pro мүмкіндігі.</p>
          <button type="button" className="ln-btn" onClick={() => setActiveTab('subscription')}>Pro-ны көру</button>
        </section>
      )}

      {tab === 'chance' && pro && (
        <section className="ln-card ux-chance">
          <h2>Грантқа түсу мүмкіндігі</h2>
          <p className="ln-side-text">Мамандығыңның өткен жылғы грант балын ресми дереккөзден қарап, төменге жаз. Мүмкіндік соңғы 5 нәтижеңнің орташасы мен тұрақтылығынан есептеледі. Бұл болжам, кепілдік емес.</p>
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
                <p>Орташа: <b>{Math.round(totals.slice(0, 5).reduce((a, b) => a + b, 0) / Math.min(5, totals.length))}</b>, мақсат: <b>{target}</b></p>
                <p className="ln-side-text">{p >= 70 ? 'Жақсы қарқын. Деңгейді ұстап тұр.' : p >= 40 ? 'Мүмкіндік бар. Әлсіз тақырыптарды «Пәндер» бөлімінде қайтала.' : 'Әзірге мақсатқа жету қиын. Тақырыптарды қайталап, әр апта сынақ тапсыр.'}</p>
              </div>
            </div>
          )}
        </section>
      )}

      {tab === 'pulse' && <React.Suspense fallback={<p className="ln-empty">Жүктелуде…</p>}><PulseLab /></React.Suspense>}

      {tab === 'chat' && <SquadChat onUpgrade={() => setActiveTab('subscription')} />}

      {run && <ExamPlayer title={run.title} sections={run.sections} minutes={run.minutes} initial={run.initial}
        onChange={persist} onFinish={finish} onClose={() => setRun(null)} />}
      {gate && <ProGate reason={gate} onClose={() => setGate(null)} />}
      {result && <ResultView {...result} full={pro} onUpgrade={() => setActiveTab('subscription')} onStudy={() => setActiveTab('subjects')} onClose={() => setResult(null)} />}
    </div>
  );
}
