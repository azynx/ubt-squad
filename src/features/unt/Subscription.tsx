import React from 'react';
import { Check, Crown, Lock, Minus } from 'lucide-react';
import { usePlan } from './plan';
import '../subjects/learn.css';
import './unt.css';

// Prices are not decided yet: set them here when they are (null = «жақында»).
const PLANS: { id: string; name: string; months: number; price: number | null; best?: boolean }[] = [
  { id: 'pro-1', name: 'Pro — 1 ай', months: 1, price: null },
  { id: 'pro-3', name: 'Pro — 3 ай', months: 3, price: null, best: true },
  { id: 'pro-6', name: 'Pro — 6 ай', months: 6, price: null },
];

// Draft of what each plan gives; only the chat limit is enforced today.
const FEATURES: [string, string | boolean, string | boolean][] = [
  ['Пәндер: микро-сабақтар, видео, тесттер', true, true],
  ['Тренажер: блиц, хронология, қатемен жұмыс', true, true],
  ['Пробный ҰБТ және апталық сынақ тестер', true, true],
  ['Грантқа түсу мүмкіндігінің болжамы', true, true],
  ['SQUAD көмекші (ИИ)', 'күніне 5 хабарлама', 'шексіз'],
];

export function Subscription() {
  const { info } = usePlan();
  const pro = info?.plan === 'pro';
  return (
    <div className="ln-root ln-page ux-page">
      <div className="ln-head">
        <div><span className="ln-kicker">Тарифтер</span><h1>Жазылым</h1></div>
        <span className="ux-plan-badge" data-pro={pro || undefined}>{pro ? <><Crown size={16} aria-hidden="true" /> Pro{info?.until ? ` · ${new Date(info.until).toLocaleDateString('kk-KZ')} дейін` : ''}</> : 'Тегін тариф'}</span>
      </div>

      <section className="ux-plans">
        {PLANS.map((p) => (
          <article key={p.id} className="ln-card ux-plan" data-best={p.best || undefined}>
            <div className="ux-plan-head"><strong>{p.name}</strong>{p.best && <span>Ең тиімді</span>}</div>
            <p className="ux-price">{p.price ? `${p.price.toLocaleString('ru-RU')} ₸` : 'Бағасы жақында'}</p>
            {p.price && p.months > 1 && <small className="ln-side-text">{Math.round(p.price / p.months).toLocaleString('ru-RU')} ₸ / ай</small>}
            <button type="button" className="ln-btn ln-btn--wide" disabled><Lock size={16} aria-hidden="true" />Төлем жақында қосылады</button>
          </article>
        ))}
      </section>

      <section className="ln-card">
        <h2 className="ln-side-title">Тегін және Pro</h2>
        <table className="ux-table ux-compare">
          <thead><tr><th scope="col">Мүмкіндік</th><th scope="col">Тегін</th><th scope="col">Pro</th></tr></thead>
          <tbody>
            {FEATURES.map(([name, free, paid]) => (
              <tr key={name}>
                <th scope="row">{name}</th>
                <td>{free === true ? <Check aria-label="бар" /> : free === false ? <Minus aria-label="жоқ" /> : free}</td>
                <td>{paid === true ? <Check aria-label="бар" /> : paid === false ? <Minus aria-label="жоқ" /> : <b>{paid}</b>}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="ln-sources">Тариф мазмұны мен бағасы әлі талқылануда. Төлем қосылғанда мерзім біткенде картадан ақша автоматты түрде шешілмейді, прогресің сақталады.</p>
      </section>
    </div>
  );
}
