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
import './Royal.css';

// Prices agreed with the owner (2026-11). Payment needs a seller (ИП/ТОО), so buying is not open yet.
const PLANS: { id: string; name: string; months: number; price: number; }[] = [
  { id: 'pro-1', name: 'Pro — 1 ай', months: 1, price: 2490 },
  { id: 'pro-3', name: 'Pro — 3 ай', months: 3, price: 5990 },
  { id: 'pro-6', name: 'Pro — 6 ай', months: 6, price: 8990 },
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
  const ru = (()=>{try{return localStorage.getItem('ubt_landing_language')==='ru';}catch{return false;}})();
  const t=(kk:string,rus:string)=>ru?rus:kk;
  const [plan,setPlan]=useState(PLANS[0]);
  const money=(amount:number)=>Math.round(amount).toLocaleString('ru-RU')+' ₸';
  const duration=(months:number)=>months+' '+t('ай',months===1?'месяц':months===3?'месяца':'месяцев');
  const groups: {name:string;rows:[string,string|boolean,string|boolean][]}[] = [
    {name:'SQUAD AI',rows:[
      [t('ЖИ сұрақтары','Вопросы ИИ'),t('күніне 8','8 в день'),t('күніне 100','100 в день')],
      [t('Оқулық бойынша сұрақтар','Вопросы по учебнику'),t('күніне 3','3 в день'),t('күніне 80','80 в день')],
      [t('Мұғалім, Басқаша, Оқулық','Учитель, Иначе, Учебник'),true,true],
      [t('Сократ және ҰБТ Коуч','Сократ и ЕНТ Коуч'),false,true],
      [t('Түсіндіру тәсілдері','Способы объяснения'),'2','6'],
    ]},
    {name:t('ҰБТ және жаттығу','ЕНТ и практика'),rows:[
      [t('Пәндер бойынша сабақтар мен видео','Уроки и видео по предметам'),true,true],
      [t('Тақырып, бөлім және пән тесттері','Тесты по темам, разделам и предметам'),t('күніне 3','3 в день'),t('Шексіз','Без лимита')],
      [t('Апталық сынақ тесті','Пробный ЕНТ этой недели'),true,true],
      [t('Шексіз сынақ тесттері мен мұрағат','Пробные ЕНТ без ограничений и архив'),false,true],
      [t('Нәтижелерді талдау','Разбор результатов'),t('Жалпы балл','Общий балл'),t('Тақырыптар, уақыт, түсіндірме','Темы, время, объяснения')],
      [t('Грантқа түсу мүмкіндігін бағалау','Оценка шансов на грант'),false,true],
      [t('Тақырыптар мен хронология','Темы и хронология'),true,true],
      [t('60 секундтық блиц','Блиц на 60 секунд'),t('күніне 1','1 в день'),t('Шексіз','Без лимита')],
      [t('Қателер, даталар, тұлғалар, қиын есептер','Ошибки, даты, личности, сложные задачи'),false,true],
    ]},
    {name:t('Курстар мен құралдар','Курсы и инструменты'),rows:[
      [t('СТ Куратор Али','СТ Куратор Али'),t('аптасына 3 мин','3 мин в неделю'),t('әр 5 сағатта 5 мин','5 мин раз в 5 часов')],
      [t('Али курсы','Курс Али'),t('күніне 2 сабақ','2 урока в день'),t('Шексіз','Без лимита')],
      ['Python',t('2 сабақ және ПК нұсқаулығы','2 урока и гайд по ПК'),t('Курс пен сертификат','Курс и сертификат')],
      ['SQUAD OMNI',t('күніне 3 + автопилот','3 в день + автопилот'),t('күніне 80 + Deep','80 в день + Deep')],
      [t('ЖИ радио','ИИ-радио'),t('1 эфир және демо','1 эфир и демо'),t('күніне 3 эфир','3 эфира в день')],
      [t('Конспекттен квиз жасау','Квиз по конспекту'),t('күніне 1','1 в день'),t('күніне 15','15 в день')],
      [t('SQUAD көмекші','Помощник SQUAD'),t('күніне 5 хабарлама','5 сообщений в день'),t('Шексіз','Без лимита')],
      [t('SQUAD кітаптары мен комикстері','Книги и комиксы SQUAD'),false,true],
      [t('Оқу трекері, мақсаттар, чат, шайқастар','Трекер чтения, цели, чат, битвы'),true,true],
    ]},
  ];
  const value=(x:string|boolean)=>typeof x==='string'?x:x?<Check size={19} aria-label={t('Бар','Есть')}/>:<Minus size={18} aria-label={t('Жоқ','Нет')}/>;
  return (
    <div className="ln-root royal">
      {latest?.status === 'pending' && (
        <p className="kp-status" role="status"><Clock size={18} aria-hidden="true" /> Төлемің тексерілуде · код <b>{latest.code}</b>. Тексерілген соң Pro {latest.months} айға қосылады.</p>
      )}
      {latest?.status === 'rejected' && (
        <p className="kp-status" data-bad role="status">Соңғы төлем расталмады (код <b>{latest.code}</b>). Сұрақ болса: squadubt@gmail.com.</p>
      )}

      <section className="royal-card">
        <div className="royal-banner">
          <svg className="royal-crown" viewBox="0 0 300 200" aria-hidden="true">
            <defs>
              <linearGradient id="metal" x2="1" y2=".25"><stop stopColor="#b96312"/><stop offset=".27" stopColor="#ffe28b"/><stop offset=".48" stopColor="#fff6cc"/><stop offset=".7" stopColor="#efaa3e"/><stop offset="1" stopColor="#ffd36a"/></linearGradient>
            </defs>
            <g transform="rotate(-10 150 100)">
              <ellipse cx="154" cy="110" rx="134" ry="48" fill="none" stroke="#ffe2a270"/>
              <ellipse cx="154" cy="110" rx="146" ry="68" fill="none" stroke="#ffe2a244" strokeDasharray="3 7"/>
              <g fill="url(#metal)" stroke="#ffeaaf" strokeLinejoin="round">
                <path d="M72 66 112 95 150 35 188 95 228 66 209 136 Q150 153 91 136Z"/>
                <path d="M92 142 Q150 159 208 142 L205 156 Q150 175 95 156Z"/>
                <circle cx="150" cy="30" r="7"/><circle cx="70" cy="62" r="6"/><circle cx="230" cy="62" r="6"/>
              </g>
              <path d="M72 66 124 126 91 136 M228 66 175 126 209 136 M150 36 112 95 128 119" fill="#a95c1859"/>
              <path d="M150 81 166 105 150 129 134 105Z" fill="#8252e3" stroke="#fff1a5" strokeWidth="4"/>
              <path d="M150 85 150 105 137 105Z" fill="#edddff"/>
              <path d="M150 125 150 105 163 105Z" fill="#42236b"/>
            </g>
            <path fill="#fff7c9" d="M78 22 Q80 38 95 40 Q80 42 78 58 Q76 42 61 40 Q76 38 78 22 M227 129 Q230 151 249 153 Q230 156 227 177 Q224 156 205 153 Q224 151 227 129"/>
          </svg>
          <span className="royal-status">{info ? pro ? 'PRO'+(info.until?' · '+t(new Date(info.until).toLocaleDateString('kk-KZ')+' дейін','до '+new Date(info.until).toLocaleDateString('ru-RU')):'') : t('Қазіргі тариф · Тегін','Сейчас · Бесплатно') : '…'}</span>
          <h1>SQUAD <em>PRO</em></h1>
          <p>{t('5 ЖИ режимі, шексіз сынақ тесттері және қателерді толық талдау.','5 режимов ИИ, неограниченные пробные ЕНТ и подробный разбор ошибок.')}</p>
        </div>
        <div className="royal-plans" role="group" aria-label={t('Жазылым мерзімі','Срок подписки')}>
          {PLANS.map(p=><button key={p.id} aria-pressed={plan.id===p.id} onClick={()=>setPlan(p)}>
            <span>{duration(p.months)}{plan.id===p.id && <Check size={16}/>}</span>
            <strong>{money(p.price)}</strong>
            <small>{p.months>1?'≈ ':''}{money(p.price/p.months)} / {t('ай','мес.')}</small>
          </button>)}
        </div>
        <div className="royal-total">
          <div aria-live="polite">
            <small>{t('Бір реттік төлем','Разовый платёж')} · {duration(plan.months)}</small>
            <strong>{money(plan.price)}</strong>
          </div>
          <button type="button" className="kp-pay" onClick={()=>setPay({id:plan.id,name:plan.name})}>
            <span className="kp-pay-mark" aria-hidden="true">K</span>{t('Kaspi арқылы төлеу','Оплатить через Kaspi')}
          </button>
        </div>
        <p className="royal-note">{t('Kaspi аударымы. Автоматты төлем жоқ. Прогресің сақталады.','Перевод через Kaspi. Автосписаний нет. Прогресс сохраняется.')}{pro && t(' Жаңа мерзім қалған күндерге қосылады.',' Новый срок добавится к оставшимся дням.')}</p>
      </section>

      <section className="royal-compare">
        <h2>{t('Тегін және','Бесплатно и')} <em>PRO</em></h2>
        {groups.map((group,i)=><details key={group.name} open={i===0}>
          <summary>{group.name}</summary>
          <table>
            <thead><tr><th scope="col">{t('Мүмкіндік','Возможности')}</th><th scope="col">{t('Тегін','Бесплатно')}</th><th scope="col"><Crown size={15}/> PRO</th></tr></thead>
            <tbody>{group.rows.map(([name,free,paid])=><tr key={name}>
              <th scope="row">{name}</th><td>{value(free)}</td><td>{value(paid)}</td>
            </tr>)}</tbody>
          </table>
        </details>)}
      </section>

      {currentUser?.email === FOUNDER_EMAIL && <PaymentsAdmin />}
      {pay && <KaspiPay planId={pay.id} planName={pay.name} onClose={() => { setPay(null); reload(); }} onSent={loadLatest} />}
    </div>
  );
}
// source of truth: main (squad-omni-1.0)
