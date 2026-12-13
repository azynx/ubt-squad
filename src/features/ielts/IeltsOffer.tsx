import React, { useState } from 'react';
import {
  Award, BookMarked, Bot, Check, Copy, Headphones, Lock, MessageCircle,
  PhoneCall, RefreshCw, ShieldCheck, Sparkles, Target,
} from 'lucide-react';
import { auth } from '../../lib/firebase';
import type { IeltsAccess } from './access';
import { formatPrice, IELTS_FREE_AI_CHECKS, IELTS_KASPI_COPY, IELTS_KASPI_DISPLAY, IELTS_PRICE_KZT, IELTS_WHATSAPP } from './config';
import { PARAPHRASE_UPGRADES, SPEAKING_BOOSTERS, WRITING_BLUEPRINTS } from './data/bandVault';
import { LESSONS } from './data/course';
import { LISTENING_SETS } from './data/listening';
import { MOCK_TESTS } from './data/mocks';
import { READING_SETS } from './data/reading';
import { SHADOWING_TRACKS } from './data/shadowing';
import { SPEAKING_TOPICS } from './data/speaking';
import { VOCAB_DECKS } from './data/vocab';
import { WRITING_TASKS } from './data/writing';
import { RU_CHECK, RU_LESSON, RU_TASK, RU_TOPIC, RU_WORD, ruForm, useIeltsLang } from './i18n';
import type { Bi } from './types';

const paid = <T extends { free?: boolean }>(items: T[]) => items.filter((item) => !item.free).length;

/** What the purchase unlocks, counted from the real course content. */
export function offerPoints(): Bi[] {
  const words = VOCAB_DECKS.filter((deck) => !deck.free).reduce((sum, deck) => sum + deck.cards.length, 0);
  const mockPaid = MOCK_TESTS.filter((m) => !m.free).length;
  const shPaid = SHADOWING_TRACKS.filter((t) => !t.free).length;
  return [
    [`Все уроки от A1 до C2: ${LESSONS.length}, из них платных — ${paid(LESSONS)}`, `A1-ден C2-ге дейінгі барлық ${LESSONS.length} сабақ — оның ${paid(LESSONS)}-і толық курста`],
    [`${MOCK_TESTS.length} полных Cambridge Mock-тестов (L+R+W+S), ещё ${mockPaid} закрытых сейчас`, `${MOCK_TESTS.length} толық Cambridge Mock-тест (L+R+W+S), тағы ${mockPaid} нұсқасы`],
    [`Shadowing Studio: ${SHADOWING_TRACKS.length} треков с проверкой произношения (+${shPaid} PRO)`, `Shadowing Studio: айтылымды тексеретін ${SHADOWING_TRACKS.length} трек (+${shPaid} PRO)`],
    [`Reading и Listening: ещё ${paid(READING_SETS) + paid(LISTENING_SETS)} ${ruForm(paid(READING_SETS) + paid(LISTENING_SETS), RU_TASK)} с разбором каждой ошибки`, `Reading және Listening: әр қатесі талданған тағы ${paid(READING_SETS) + paid(LISTENING_SETS)} тапсырма`],
    [`Writing и Speaking: ещё ${paid(WRITING_TASKS) + paid(SPEAKING_TOPICS)} заданий и тем + безлимитный AI-экзаменатор`, `Writing пен Speaking: тағы ${paid(WRITING_TASKS) + paid(SPEAKING_TOPICS)} тапсырма және шектеусіз AI-емтихан алушы`],
    [`Band 8–9 Vault (${PARAPHRASE_UPGRADES.length} апгрейдов, ${WRITING_BLUEPRINTS.length} схем, ${SPEAKING_BOOSTERS.length} фраз) и ещё ${words} ${ruForm(words, RU_WORD)} словаря`, `Band 8–9 сейфі, сөздіктегі тағы ${words} сөз және болашақ жаңартулар тегін`],
  ];
}

export function IeltsOffer({
  access,
  checking,
  onCheck,
  reason,
}: {
  access: IeltsAccess;
  checking: boolean;
  onCheck: () => void;
  reason?: string | null;
}) {
  const { t } = useIeltsLang();
  const [copied, setCopied] = useState(false);
  const [months, setMonths] = useState(3);
  const email = auth.currentUser?.email || '';
  const price = formatPrice(IELTS_PRICE_KZT);
  const marketMonthly = 45000;
  const savedAmount = Math.max(0, months * marketMonthly - IELTS_PRICE_KZT);

  const message = t([
    `Здравствуйте! Я оплатил(а) курс IELTS PRO в UBT SQUAD (${price}). Мой e-mail в приложении: ${email || '…'}`,
    `Сәлеметсіз бе! Мен UBT SQUAD-тағы IELTS PRO курсына төлем жасадым (${price}). Қолданбадағы e-mail: ${email || '…'}`,
  ]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(IELTS_KASPI_COPY);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  };

  const bentoCards: Array<{ icon: React.ReactNode; tone: string; stat: string; title: Bi; desc: Bi }> = [
    {
      icon: <Target size={20} aria-hidden="true" />,
      tone: 'blue',
      stat: `${MOCK_TESTS.length} × 4 части`,
      title: ['Полные Cambridge Mock-тесты', 'Толық Cambridge Mock-тесттер'],
      desc: ['Listening, Reading (с маркером и навигатором 1–40), Writing и Speaking + TRF-сертификат.', 'Listening, Reading (маркер мен 1–40 навигатор), Writing, Speaking + TRF-сертификат.'],
    },
    {
      icon: <Headphones size={20} aria-hidden="true" />,
      tone: 'pink',
      stat: `${SHADOWING_TRACKS.length} треков · A2–C1`,
      title: ['Shadowing Studio', 'Shadowing Studio'],
      desc: ['Повторяй за диктором, лови ритм, сравнивай свой голос A/B и смотри точность каждого слова.', 'Диктордың ізімен қайтала, даусыңды A/B салыстыр және әр сөз дәлдігін көр.'],
    },
    {
      icon: <Bot size={20} aria-hidden="true" />,
      tone: 'green',
      stat: t(['Без лимита', 'Шектеусіз']),
      title: ['AI-экзаменатор 24/7', 'AI-емтихан алушы 24/7'],
      desc: ['Проверяет эссе Task 1/2 и устную речь по 4 официальным критериям IELTS за 10 секунд.', 'Task 1/2 эсселері мен сөйлеуді ресми 4 критерий бойынша 10 секундта бағалайды.'],
    },
    {
      icon: <PhoneCall size={20} aria-hidden="true" />,
      tone: 'yellow',
      stat: 'RU · KZ · EN',
      title: ['Живой AI-звонок', 'Тірі AI-қоңырау'],
      desc: ['Голосовой разговор в реальном времени с британским наставником Эммой, экзаменатором Грантом или жёстким Рексом 18+.', 'Британдық тәлімгер Эмма, емтихан алушы Грант немесе қатал Рекс 18+ кейіпкерлерімен дауыстық қоңырау.'],
    },
    {
      icon: <Sparkles size={20} aria-hidden="true" />,
      tone: 'orange',
      stat: `${PARAPHRASE_UPGRADES.length + WRITING_BLUEPRINTS.length + SPEAKING_BOOSTERS.length}+ шаблонов`,
      title: ['Band 8–9 Vault', 'Band 8–9 сейфі'],
      desc: ['Апгрейд фраз Band 5 → Band 9, скелеты эссе, идиомы Speaking и разбор 14 ловушек.', 'Band 5 → Band 9 сөздік жақсартуы, эссе қаңқасы және емтихан тұзақтары.'],
    },
    {
      icon: <BookMarked size={20} aria-hidden="true" />,
      tone: 'blue',
      stat: `${LESSONS.length} уроков + Медиа`,
      title: ['Уроки, учебники и словарь', 'Сабақтар, оқулықтар мен сөздік'],
      desc: ['Полная программа A1→C2, книга, подкасты SQUAD Radio, песни SQUAD Songs и карточки.', 'A1→C2 толық бағдарлама, кітап, подкасттар, әндер және интервалды сөздік.'],
    },
  ];

  return (
    <div className="il-offer-stack" id="il-offer">
      {reason && (
        <div className="il-paper il-between" data-tone="yellow" role="status">
          <div className="il-row">
            <Lock size={18} aria-hidden="true" />
            <strong>
              {t([`Ты открыл(а) PRO-материал: «${reason}»`, `PRO-материал таңдалды: «${reason}»`])}
            </strong>
          </div>
          <span className="il-chip il-chip--ink">{t(['Откроется сразу после активации', 'Қосылған соң бірден ашылады'])}</span>
        </div>
      )}

      {/* Bento Value Showcase */}
      <section className="il-sheet il-stack--lg" aria-labelledby="il-bento-title">
        <div className="il-between">
          <div className="il-stack" style={{ gap: 6 }}>
            <span className="il-chip il-chip--tone" data-tone="yellow">IELTS PRO STUDIO 2.0</span>
            <h2 className="il-h2" id="il-bento-title">
              {t(['Всё, что дают курсы за 45 000 ₸/мес — в одном кабинете', 'Айына 45 000 ₸ тұратын курстардың бәрі — бір жерде'])}
            </h2>
          </div>
          <span className="il-chip il-chip--ok">{price} · {t(['навсегда', 'мәңгілікке'])}</span>
        </div>

        <div className="il-bento">
          {bentoCards.map((c, idx) => (
            <div key={idx} className="il-bento-card" data-tone={c.tone}>
              <div className="il-between">
                <span className="il-bento-icon">{c.icon}</span>
                <span className="il-chip">{c.stat}</span>
              </div>
              <strong>{t(c.title)}</strong>
              <p>{t(c.desc)}</p>
            </div>
          ))}
        </div>

        {/* Visual Product Previews */}
        <div className="il-stack">
          <p className="b-kicker">{t(['Загляни внутрь PRO-студии', 'PRO-студияның ішкі көрінісі'])}</p>
          <div className="il-previews">
            <div className="il-preview-card" data-tone="green">
              <div className="il-between">
                <span className="il-chip il-chip--paper"><Award size={12} aria-hidden="true" /> Mock TRF</span>
                <strong>Overall 7.5</strong>
              </div>
              <div className="il-preview-bands">
                <span>L 8.0</span><span>R 7.5</span><span>W 7.0</span><span>S 7.5</span>
              </div>
              <small>{t(['Сертификат как на официальном экзамене', 'Ресми емтихандағыдай сертификат'])}</small>
            </div>

            <div className="il-preview-card" data-tone="pink">
              <div className="il-between">
                <span className="il-chip il-chip--paper"><Headphones size={12} aria-hidden="true" /> Shadowing</span>
                <strong>94% Match</strong>
              </div>
              <p lang="en" className="il-preview-quote">
                <mark>Far from</mark> <mark>being</mark> passive rest, <mark>deep sleep</mark> acts…
              </p>
              <small>{t(['Подсветка каждого произнесённого слова', 'Айтылған әр сөзді дәл көрсету'])}</small>
            </div>

            <div className="il-preview-card" data-tone="blue">
              <div className="il-between">
                <span className="il-chip il-chip--paper"><Bot size={12} aria-hidden="true" /> Band 9 Vault</span>
                <strong>5.0 → 9.0</strong>
              </div>
              <p lang="en" className="il-preview-diff">
                <del>creates many problems</del> → <ins>precipitates systemic strain</ins>
              </p>
              <small>{t(['Моментальная замена слабых фраз в эссе', 'Әлсіз тіркестерді бір басумен жақсарту'])}</small>
            </div>
          </div>
        </div>
      </section>

      {/* Comparison & Interactive Savings Calculator */}
      <section className="il-grid-2">
        <div className="il-sheet il-stack--lg">
          <h3 className="il-h3">{t(['Сравни стоимость подготовки', 'Дайындық бағасын салыстыр'])}</h3>
          <div className="il-compare">
            <div className="il-compare-row">
              <span>{t(['Индивидуальный репетитор', 'Жеке репетитор'])}</span>
              <b>~60 000 ₸ / мес</b>
            </div>
            <div className="il-compare-row">
              <span>{t(['Офлайн / онлайн языковая школа', 'Тіл курстары (айына)'])}</span>
              <b>~45 000 ₸ / мес</b>
            </div>
            <div className="il-compare-row" data-win="true">
              <span><strong>UBT SQUAD IELTS PRO</strong> · {t(['полный пакет', 'толық пакет'])}</span>
              <b>{price} · {t(['1 раз навсегда', '1 рет мәңгіге'])}</b>
            </div>
          </div>
        </div>

        <div className="il-paper il-stack--lg" data-tone="yellow">
          <div className="il-between">
            <h3 className="il-h3">{t(['Калькулятор экономии', 'Үнемдеу калькуляторы'])}</h3>
            <span className="il-chip il-chip--ink">{months} {t([ruForm(months, ['месяц', 'месяца', 'месяцев']), 'ай'])}</span>
          </div>
          <label className="il-stack" style={{ gap: 8 }}>
            <span className="il-muted">{t(['Сколько месяцев готовишься к IELTS?', 'IELTS-ке қанша ай дайындаласың?'])}</span>
            <input
              type="range"
              min={1}
              max={6}
              value={months}
              onChange={(e) => setMonths(Number(e.target.value))}
              style={{ accentColor: 'var(--b-on-paper)', width: '100%' }}
            />
          </label>
          <div className="il-between">
            <div>
              <span className="il-muted" style={{ display: 'block' }}>{t(['Твоя экономия вместо школы:', 'Курс орнына үнемің:'])}</span>
              <strong style={{ font: '700 clamp(26px, 4vw, 34px)/1.1 var(--b-font-display)' }}>
                {formatPrice(savedAmount)}
              </strong>
            </div>
            <span className="il-chip il-chip--ok">−{Math.round((savedAmount / (months * marketMonthly)) * 100)}%</span>
          </div>
        </div>
      </section>

      {/* Original Kaspi Checkout Card (Preserved Logic & Enhanced Clarity) */}
      <section className="il-paper il-offer" data-tone="pink" aria-labelledby="il-offer-title">
        <div className="il-stack--lg">
          <p className="b-kicker">{t(['Полный доступ PRO', 'Толық PRO қолжетімділік'])}</p>
          <h2 className="il-h2" id="il-offer-title">
            {t(['Открой всё, что нужно для ', 'Қажеттінің бәрін аш: '])}
            <span className="b-hl b-hl--green">{t(['твоего балла', 'өз балың үшін'])}</span>
          </h2>
          <ul className="il-ticks">
            {offerPoints().map((point, index) => (
              <li key={index}>
                <Check aria-hidden="true" /> <span>{t(point)}</span>
              </li>
            ))}
          </ul>
          <p className="il-muted">
            {t([
              `Бесплатно навсегда остаются диагностика, личный план, ${LESSONS.length - paid(LESSONS)} ${ruForm(LESSONS.length - paid(LESSONS), RU_LESSON)}, Mock №1, 3 трека Shadowing, первые задания тренажёров и ${IELTS_FREE_AI_CHECKS} ${ruForm(IELTS_FREE_AI_CHECKS, RU_CHECK)} AI-экзаменатора.`,
              `Диагностика, жеке жоспар, ${LESSONS.length - paid(LESSONS)} сабақ, Mock №1, Shadowing-тің 3 трегі, алғашқы тапсырмалар және AI-емтихан алушының ${IELTS_FREE_AI_CHECKS} тексеруі тегін қалады.`,
            ])}
          </p>
        </div>

        <div className="il-pay">
          <div className="il-price">
            {price}
            <small>{t(['разовый платёж · доступ навсегда · все обновления бесплатно', 'бір реттік төлем · мерзімсіз · барлық жаңартулар тегін'])}</small>
          </div>
          <ol>
            <li>{t([`Переведи ${price} на Kaspi`, `Kaspi-ге ${price} аудар`])}</li>
            <li>{t(['Отправь чек в WhatsApp и укажи e-mail из приложения', 'Чекті WhatsApp-қа жіберіп, қолданбадағы e-mail-ді көрсет'])}</li>
            <li>{t(['Куратор откроет доступ — нажми «Проверить доступ»', 'Куратор қолжетімділікті ашады — «Қолжетімділікті тексеру» батырмасын бас'])}</li>
          </ol>
          <button type="button" className="b-btn b-btn--paper" onClick={copy}>
            {copied ? <Check size={18} aria-hidden="true" /> : <Copy size={18} aria-hidden="true" />}
            {copied ? t(['Номер скопирован', 'Нөмір көшірілді']) : `Kaspi: ${IELTS_KASPI_DISPLAY}`}
          </button>
          <a className="b-btn b-btn--green" href={`https://wa.me/${IELTS_WHATSAPP}?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer">
            <MessageCircle size={18} aria-hidden="true" /> {t(['Отправить чек в WhatsApp', 'Чекті WhatsApp-қа жіберу'])}
          </a>
          <button type="button" className="b-btn b-btn--ink" onClick={onCheck} disabled={checking}>
            <RefreshCw size={16} aria-hidden="true" className={checking ? 'il-spin' : undefined} />
            {t(['Я оплатил — проверить доступ', 'Төледім — қолжетімділікті тексеру'])}
          </button>
          <p style={{ font: '700 12.5px/1.45 var(--b-font-text)' }}>
            <ShieldCheck size={14} aria-hidden="true" style={{ verticalAlign: -2, marginRight: 6 }} />
            {access.signedIn
              ? email
                ? t([`Доступ привязывается к аккаунту ${email}.`, `Қолжетімділік ${email} аккаунтына байланады.`])
                : t(['Доступ привязывается к твоему аккаунту.', 'Қолжетімділік сенің аккаунтыңа байланады.'])
              : t(['Сначала войди в аккаунт: доступ привязывается к нему.', 'Алдымен аккаунтқа кір: қолжетімділік соған байланады.'])}
          </p>
        </div>
      </section>
    </div>
  );
}
