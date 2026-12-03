import React, { useEffect, useState } from 'react';
import { Check, Clock, Crown, Minus } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { apiFetch } from '../../lib/apiFetch';
import { usePlan } from './plan';
import { KaspiPay } from './KaspiPay';
import { PaymentsAdmin } from './PaymentsAdmin';
import './kaspi.css';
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
  ['🔥 СТ Куратор Али (16 пән + басқа курстан база жүктеу, КАЗ+РУС прожарка & мем)', 'аптасына 3 минут (тест-драйв)', 'әр 5 сағат сайын 5 минут!'],
  ['Пәндер: барлық микро-сабақтар мен видео', true, true],
  ['Пәндер: тақырып, бөлім және пән тесттері', 'күніне 3 тест', 'шексіз'],
  ['Тренажер: тақырып бойынша, хронология', true, true],
  ['Тренажер: блиц 60 секунд', 'күніне 1', 'шексіз'],
  ['Тренажер: қатемен жұмыс, дата ↔ оқиға, тұлға ↔ дерек, қиын есептер', false, true],
  ['ҰБТ: осы аптаның сынақ тесті', true, true],
  ['ҰБТ: шексіз пробный ҰБТ және өткен апталар мұрағаты', false, true],
  ['Нәтиженің толық талдауы: әлсіз тақырыптар, уақыт, түсіндірмелер', 'тек жалпы балл', true],
  ['Грантқа түсу мүмкіндігі', false, true],
  ['Али курсы', 'күніне 2 сабақ', 'шексіз'],
  ['Python бағдарламалау курсы (8 әлем, 20 сабақ, IDE, GameDev, ИИ)', 'алғашқы 2 сабақ + ПК гайд', 'толық курс + сертификат'],
  ['SQUAD OMNI 1.0 (Фото-сканер, Голограмма-тақта, Автопилот)', 'күніне 3 сұраныс + автопилот', 'күніне 80 + Deep ✦ режимі'],
  ['AI-Радио 3D «Эфирге кір» (Дамир & Айлин + Фонк)', '1 рет тегін сынақ эфирі + демо', 'күніне 3 эксклюзив 3D-эфир'],
  ['Аңыздар Пагы (22 тарихи/ғылым картасы, 3v3)', '2 стартовый + күнделікті пак', 'күнделікті VIP Мифтік пак (3% Galactic)'],
  ['ИИ материал: конспекттен квиз жасау', 'күніне 1', 'күніне 15'],
  ['SQUAD көмекші (ИИ)', 'күніне 5 хабарлама', 'шексіз'],
  ['Кітапхана: ҰБТ SQUAD кітаптары, тақырыптар мен комикстер', false, true],
  ['Кітап оқу трекері, мақсаттар, сквад чаты, шайқастар', true, true],
];

const FOUNDER_EMAIL = 'dalelhanali517@gmail.com';

export function Subscription() {
  const { info, reload } = usePlan();
  const { currentUser } = useApp();
  const pro = info?.plan === 'pro';
  const [pay, setPay] = useState<{ id: string; name: string } | null>(null);
  const [latest, setLatest] = useState<{ status: string; code: string; months: number } | null>(null);
  const loadLatest = () => { apiFetch('/api/payments/mine').then((r) => (r.ok ? r.json() : null)).then((d) => setLatest(d?.latest ?? null)).catch(() => {}); };
  useEffect(loadLatest, []);
  return (
    <div className="ln-root ln-page ux-page">
      <div className="ln-head">
        <div><span className="ln-kicker">Тарифтер</span><h1>Жазылым</h1></div>
        <span className="ux-plan-badge" data-pro={pro || undefined}>{pro ? <><Crown size={16} aria-hidden="true" /> Pro{info?.until ? ` · ${new Date(info.until).toLocaleDateString('kk-KZ')} дейін` : ''}</> : 'Тегін тариф'}</span>
      </div>

      {latest?.status === 'pending' && (
        <p className="kp-status" role="status"><Clock size={18} aria-hidden="true" /> Төлемің тексерілуде · код <b>{latest.code}</b>. Тексерілген соң Pro {latest.months} айға қосылады.</p>
      )}
      {latest?.status === 'rejected' && (
        <p className="kp-status" data-bad role="status">Соңғы төлем расталмады (код <b>{latest.code}</b>). Сұрақ болса: squadubt@gmail.com.</p>
      )}

      <section className="ux-plans">
        {PLANS.map((p) => (
          <article key={p.id} className="ln-card ux-plan" data-best={p.best || undefined}>
            <div className="ux-plan-head"><strong>{p.name}</strong>{p.best && <span>Ең тиімді</span>}</div>
            <p className="ux-price">{p.price.toLocaleString('ru-RU')} ₸</p>
            {p.months > 1 && <small className="ln-side-text">{Math.round(p.price / p.months).toLocaleString('ru-RU')} ₸ / ай</small>}
            <button type="button" className="kp-pay" onClick={() => setPay({ id: p.id, name: p.name })}>
              <span className="kp-pay-mark" aria-hidden="true">K</span>Kaspi арқылы төлеу
            </button>
            <small className="kp-pay-note">Kaspi аударымы</small>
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
        <p className="ln-sources">Алдын ала төлем: мерзім біткенде ақша автоматты түрде шешілмейді, прогресің сақталады. Pro ұзартылса, жаңа ай қалған мерзімге қосылады.</p>
      </section>

      {currentUser?.email === FOUNDER_EMAIL && <PaymentsAdmin />}
      {pay && <KaspiPay planId={pay.id} planName={pay.name} onClose={() => { setPay(null); reload(); }} onSent={loadLatest} />}
    </div>
  );
}
// source of truth: main (squad-omni-1.0)
