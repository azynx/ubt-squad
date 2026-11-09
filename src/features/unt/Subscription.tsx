import React from 'react';
import { Check, Crown, Lock, Minus } from 'lucide-react';
import { usePlan } from './plan';
import '../subjects/learn.css';
import './unt.css';

// Prices agreed with the owner (2026-11). Payment needs a seller (ИП/ТОО), so buying is not open yet.
const PLANS: { id: string; name: string; months: number; price: number; best?: boolean }[] = [
  { id: 'pro-1', name: 'Pro — 1 ай', months: 1, price: 2490 },
  { id: 'pro-3', name: 'Pro — 3 ай', months: 3, price: 5990, best: true },
  { id: 'pro-6', name: 'Pro — 6 ай', months: 6, price: 8990 },
];

// What each plan gives. Free keeps all learning; Pro adds depth and removes limits.
const FEATURES: [string, string | boolean, string | boolean][] = [
  ['Пәндер: барлық микро-сабақтар мен видео', true, true],
  ['Пәндер: тақырып, бөлім және пән тесттері', 'күніне 3 тест', 'шексіз'],
  ['Тренажер: тақырып бойынша, хронология', true, true],
  ['Тренажер: блиц 60 секунд', 'күніне 1', 'шексіз'],
  ['Тренажер: қатемен жұмыс, дата ↔ оқиға, тұлға ↔ дерек, қиын есептер', false, true],
  ['ҰБТ: осы аптаның сынақ тесті', true, true],
  ['ҰБТ: шексіз пробный ҰБТ және өткен апталар мұрағаты', false, true],
  ['Нәтиженің толық талдауы: әлсіз тақырыптар, уақыт, түсіндірмелер', 'тек жалпы балл', true],
  ['Грантқа түсу мүмкіндігі', false, true],
  ['SQUAD көмекші (ИИ)', 'күніне 5 хабарлама', 'шексіз'],
  ['Кітаптар, мақсаттар, кітапхана, сквад чаты, шайқастар', true, true],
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
            <p className="ux-price">{p.price.toLocaleString('ru-RU')} ₸</p>
            {p.months > 1 && <small className="ln-side-text">{Math.round(p.price / p.months).toLocaleString('ru-RU')} ₸ / ай</small>}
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
        <p className="ln-sources">Төлем жақында қосылады. Алдын ала төлем: мерзім біткенде картадан ақша автоматты түрде шешілмейді, прогресің сақталады.</p>
      </section>
    </div>
  );
}
