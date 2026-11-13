import React, { useEffect, useMemo, useState } from 'react';
import { Check, Flag, RefreshCw, X, RotateCcw, Users } from 'lucide-react';
import { REPORT_KINDS, type ReportKind } from './bus';
import {
  countReferrals, listReports, setReportStatus, REFERRAL_SOURCES,
  type BugReport, type ReferralSource, type ReportStatus,
} from './feedbackApi';
import { KIND_COPY } from './ReportDialog';
import { REFERRAL_COPY } from './ReferralSurvey';

const STATUS_COPY: Record<ReportStatus, { label: string; cls: string }> = {
  new: { label: 'Жаңа', cls: 'bg-amber-500/15 text-amber-300 border-amber-500/30' },
  fixed: { label: 'Түзетілді', cls: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30' },
  rejected: { label: 'Қабылданбады', cls: 'bg-slate-700/40 text-slate-300 border-slate-600' },
};

const when = (r: BugReport) => {
  const d = r.createdAt?.toDate?.();
  return d ? d.toLocaleString('ru-RU', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '';
};

/** Founder-only: student reports with status, and the «қайдан білдіңіз?» tally. */
export function AdminFeedback() {
  return (
    <div className="space-y-6">
      <ReportsAdmin />
      <ReferralAdmin />
    </div>
  );
}

function ReportsAdmin() {
  const [reports, setReports] = useState<BugReport[] | null>(null);
  const [error, setError] = useState('');
  const [status, setStatus] = useState<ReportStatus | 'all'>('new');
  const [kind, setKind] = useState<ReportKind | 'all'>('all');
  const [busy, setBusy] = useState<string | null>(null);

  const load = async () => {
    setError('');
    try {
      setReports(await listReports());
    } catch (err: any) {
      setReports([]);
      setError(err?.code === 'permission-denied'
        ? 'Firestore рұқсат бермеді: жаңа firestore.rules жариялаңыз.'
        : 'Жүктелмеді. Қайта көріңіз.');
    }
  };
  useEffect(() => { void load(); }, []);

  const shown = useMemo(
    () => (reports ?? []).filter((r) => (status === 'all' || r.status === status) && (kind === 'all' || r.kind === kind)),
    [reports, status, kind],
  );
  const counts = useMemo(() => {
    const c: Record<string, number> = { all: reports?.length ?? 0, new: 0, fixed: 0, rejected: 0 };
    (reports ?? []).forEach((r) => { c[r.status] = (c[r.status] ?? 0) + 1; });
    return c;
  }, [reports]);

  const change = async (r: BugReport, next: ReportStatus) => {
    setBusy(r.id);
    try {
      await setReportStatus(r.id, next);
      setReports((list) => (list ?? []).map((x) => (x.id === r.id ? { ...x, status: next } : x)));
    } catch {
      setError('Статус сақталмады.');
    }
    setBusy(null);
  };

  return (
    <section className="p-4 sm:p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl space-y-4" aria-labelledby="fb-admin-reports">
      <div className="flex items-center justify-between gap-3">
        <h3 id="fb-admin-reports" className="text-base font-bold text-white flex items-center gap-2">
          <Flag className="w-4 h-4 text-amber-400" /> Оқушылардың хабарламалары
          {counts.new > 0 && <span className="px-2 py-0.5 rounded-md bg-amber-500 text-slate-950 text-[11px] font-black">{counts.new} жаңа</span>}
        </h3>
        <button type="button" onClick={() => void load()} className="p-2 rounded-xl border border-slate-700 text-slate-300 hover:text-white" aria-label="Жаңарту" title="Жаңарту">
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Статус">
        {(['new', 'fixed', 'rejected', 'all'] as const).map((s) => (
          <button key={s} type="button" aria-pressed={status === s} onClick={() => setStatus(s)}
            className={`px-3 py-1.5 rounded-full text-xs font-bold border ${status === s ? 'bg-amber-500 text-slate-950 border-amber-500' : 'border-slate-700 text-slate-300'}`}>
            {s === 'all' ? 'Барлығы' : STATUS_COPY[s].label} · {counts[s] ?? 0}
          </button>
        ))}
        <select value={kind} onChange={(e) => setKind(e.target.value as ReportKind | 'all')} aria-label="Түрі"
          className="px-3 py-1.5 rounded-full text-xs font-bold bg-slate-800 border border-slate-700 text-slate-200">
          <option value="all">Барлық түрі</option>
          {REPORT_KINDS.map((k) => <option key={k} value={k}>{KIND_COPY[k].icon} {KIND_COPY[k].kk}</option>)}
        </select>
      </div>

      {error && <p className="text-sm text-rose-300" role="alert">{error}</p>}
      {reports === null ? (
        <p className="text-sm text-slate-400">Жүктелуде…</p>
      ) : shown.length === 0 ? (
        <p className="text-sm text-slate-400">Бұл сүзгі бойынша хабарлама жоқ.</p>
      ) : (
        <ul className="space-y-3">
          {shown.map((r) => (
            <li key={r.id} className="p-4 rounded-2xl bg-slate-800/50 border border-slate-700/60 space-y-2">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className={`px-2 py-0.5 rounded-md border font-bold ${STATUS_COPY[r.status]?.cls ?? ''}`}>{STATUS_COPY[r.status]?.label ?? r.status}</span>
                <span className="font-bold text-slate-200">{KIND_COPY[r.kind]?.icon} {KIND_COPY[r.kind]?.kk ?? r.kind}</span>
                <span className="text-slate-400">{when(r)}</span>
                <span className="text-slate-400 truncate max-w-[12rem]" title={r.uid}>· {r.userName || r.uid}</span>
              </div>
              <p className="text-sm text-white whitespace-pre-wrap break-words">{r.message}</p>
              {(r.context?.text || r.context?.itemId || r.context?.subject || r.context?.topic) && (
                <div className="text-xs text-slate-300 bg-slate-900/70 rounded-xl p-3 space-y-1 break-words">
                  {(r.context.subject || r.context.topic) && <p className="font-bold">{[r.context.subject, r.context.topic].filter(Boolean).join(' · ')}</p>}
                  {r.context.text && <p className="text-slate-400">«{r.context.text}»</p>}
                  {r.context.itemId && <p className="font-mono text-slate-500">{r.context.itemType === 'lesson' ? 'lesson' : 'question'}: {r.context.itemId}</p>}
                </div>
              )}
              {r.page && <p className="text-[11px] font-mono text-slate-500 break-all">{r.page}</p>}
              <div className="flex flex-wrap gap-2 pt-1">
                {r.status !== 'fixed' && (
                  <button type="button" disabled={busy === r.id} onClick={() => void change(r, 'fixed')}
                    className="px-3 py-2 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-bold flex items-center gap-1 disabled:opacity-50">
                    <Check className="w-4 h-4" /> Түзетілді
                  </button>
                )}
                {r.status !== 'rejected' && (
                  <button type="button" disabled={busy === r.id} onClick={() => void change(r, 'rejected')}
                    className="px-3 py-2 rounded-xl border border-slate-600 text-slate-300 text-xs font-bold flex items-center gap-1 disabled:opacity-50">
                    <X className="w-4 h-4" /> Қабылданбады
                  </button>
                )}
                {r.status !== 'new' && (
                  <button type="button" disabled={busy === r.id} onClick={() => void change(r, 'new')}
                    className="px-3 py-2 rounded-xl border border-slate-700 text-slate-400 text-xs font-bold flex items-center gap-1 disabled:opacity-50">
                    <RotateCcw className="w-4 h-4" /> Жаңаға қайтару
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
      <p className="text-[11px] text-slate-500">Соңғы 200 хабарлама көрсетіледі.</p>
    </section>
  );
}

function ReferralAdmin() {
  const [data, setData] = useState<{ counts: Record<ReferralSource, number>; others: string[] } | null>(null);
  const [error, setError] = useState('');
  const load = async () => {
    setError('');
    try { setData(await countReferrals()); } catch (err: any) {
      setError(err?.code === 'permission-denied' ? 'Firestore рұқсат бермеді: жаңа firestore.rules жариялаңыз.' : 'Жүктелмеді.');
    }
  };
  useEffect(() => { void load(); }, []);

  const answered = data ? REFERRAL_SOURCES.reduce((sum, s) => sum + data.counts[s], 0) : 0;
  const max = data ? Math.max(1, ...REFERRAL_SOURCES.map((s) => data.counts[s])) : 1;
  const sorted = data ? [...REFERRAL_SOURCES].sort((a, b) => data.counts[b] - data.counts[a]) : [];

  return (
    <section className="p-4 sm:p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl space-y-4" aria-labelledby="fb-admin-referral">
      <div className="flex items-center justify-between gap-3">
        <h3 id="fb-admin-referral" className="text-base font-bold text-white flex items-center gap-2">
          <Users className="w-4 h-4 text-amber-400" /> Платформа туралы қайдан білді?
        </h3>
        <button type="button" onClick={() => void load()} className="p-2 rounded-xl border border-slate-700 text-slate-300 hover:text-white" aria-label="Жаңарту" title="Жаңарту">
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>
      {error && <p className="text-sm text-rose-300" role="alert">{error}</p>}
      {!data && !error && <p className="text-sm text-slate-400">Жүктелуде…</p>}
      {data && (
        <>
          <p className="text-xs text-slate-400">Жауап берді: <strong className="text-white">{answered}</strong> · Өткізіп жіберді: <strong className="text-white">{data.counts.skipped}</strong></p>
          <ul className="space-y-2">
            {sorted.map((s) => {
              const n = data.counts[s];
              const pct = answered ? Math.round((n / answered) * 100) : 0;
              return (
                <li key={s} className="grid grid-cols-[minmax(0,10rem)_1fr_auto] items-center gap-3 text-xs">
                  <span className="text-slate-200 font-bold truncate">{REFERRAL_COPY[s].icon} {REFERRAL_COPY[s].kk}</span>
                  <span className="h-2.5 rounded-full bg-slate-800 overflow-hidden" aria-hidden="true">
                    <span className="block h-full rounded-full bg-amber-400" style={{ width: `${(n / max) * 100}%` }} />
                  </span>
                  <span className="font-mono text-slate-300 tabular-nums">{n} · {pct}%</span>
                </li>
              );
            })}
          </ul>
          {data.others.length > 0 && (
            <details className="text-xs text-slate-300">
              <summary className="cursor-pointer font-bold">«Басқа» жауаптары ({data.others.length})</summary>
              <ul className="mt-2 space-y-1 list-disc pl-5">{data.others.map((o, i) => <li key={i} className="break-words">{o}</li>)}</ul>
            </details>
          )}
        </>
      )}
    </section>
  );
}
