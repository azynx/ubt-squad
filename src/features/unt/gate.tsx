import React, { useEffect } from 'react';
import { Crown, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { usePlan } from './plan';
import '../subjects/learn.css';

/** Free-plan limits. The chat limit is enforced on the server (server/squadChat.ts). */
export const FREE_LIMITS = { topicTestsPerDay: 3, blitzPerDay: 1, aliLessonsPerDay: 2 };

export function usePro() {
  const { info } = usePlan();
  return { pro: info?.plan === 'pro', known: info !== null };
}

const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
};
/** A per-day counter kept in this browser, e.g. topic tests on the free plan. */
export function dailyLeft(key: string, limit: number): number {
  try {
    const v = JSON.parse(localStorage.getItem(`ubt-quota-${key}`) || 'null');
    return v?.day === today() ? Math.max(0, limit - v.count) : limit;
  } catch { return limit; }
}
export function takeDaily(key: string, limit: number): boolean {
  const left = dailyLeft(key, limit);
  if (left <= 0) return false;
  try { localStorage.setItem(`ubt-quota-${key}`, JSON.stringify({ day: today(), count: limit - left + 1 })); } catch { /* not counted */ }
  return true;
}

/** Counts distinct items a day (e.g. lessons): reopening one already opened today is free. */
export function takeDailyUnique(key: string, id: string, limit: number): boolean {
  try {
    const v = JSON.parse(localStorage.getItem(`ubt-quota-${key}`) || 'null');
    const ids: string[] = v?.day === today() ? v.ids ?? [] : [];
    if (ids.includes(id)) return true;
    if (ids.length >= limit) return false;
    localStorage.setItem(`ubt-quota-${key}`, JSON.stringify({ day: today(), ids: [...ids, id] }));
    return true;
  } catch { return true; }
}

/** Explains what Pro adds when a free learner reaches a Pro feature or a daily limit. */
export function ProGate({ reason, onClose }: { reason: string; onClose: () => void }) {
  const { setActiveTab } = useApp();
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div className="ln-root ln-sheet-wrap pro-gate" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="ln-sheet" role="dialog" aria-modal="true" aria-labelledby="pro-gate-title">
        <div className="ln-sheet-head">
          <h2 id="pro-gate-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}><Crown size={22} color="#ffc800" aria-hidden="true" /> Pro мүмкіндігі</h2>
          <button type="button" className="ln-x" onClick={onClose} aria-label="Жабу"><X /></button>
        </div>
        <p className="ln-copy">{reason}</p>
        <p className="ln-side-text" style={{ margin: 0 }}>Pro: 🔥 СТ Куратор Али (5 мин әр 5 сағат сайын + өз базаңды жүктеу), шексіз пробный ҰБТ, AI-Радио 3D (күніне 3 эфир), VIP Мифтік Gacha-пактар (3% Galactic), SQUAD OMNI 1.0 (фото-разбор + Deep ✦), Python курсы (8 әлем, 20 сабақ), кітапхана мен тренажерлер. 1 ай — 2 490 ₸, 3 ай — 5 990 ₸, 6 ай — 8 990 ₸.</p>
        <div className="ln-row">
          <button type="button" className="ln-btn" onClick={() => { onClose(); setActiveTab('subscription'); }}><Crown size={18} aria-hidden="true" />Pro-ны көру</button>
          <button type="button" className="ln-btn ln-btn--ghost" onClick={onClose}>Кейін</button>
        </div>
      </div>
    </div>
  );
}
// source of truth: main (squad-omni-1.0)
