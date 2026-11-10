import React, { useState } from 'react';
import { Check, Copy, MessageCircle, RefreshCw, ShieldCheck } from 'lucide-react';
import { auth } from '../../lib/firebase';
import type { IeltsAccess } from './access';
import { formatPrice, IELTS_FREE_AI_CHECKS, IELTS_KASPI_COPY, IELTS_KASPI_DISPLAY, IELTS_PRICE_KZT, IELTS_WHATSAPP } from './config';
import { LESSONS } from './data/course';
import { LISTENING_SETS } from './data/listening';
import { READING_SETS } from './data/reading';
import { SPEAKING_TOPICS } from './data/speaking';
import { VOCAB_DECKS } from './data/vocab';
import { WRITING_TASKS } from './data/writing';
import { RU_CHECK, RU_LESSON, RU_TASK, RU_TOPIC, RU_WORD, ruForm, useIeltsLang } from './i18n';
import type { Bi } from './types';

const paid = <T extends { free?: boolean }>(items: T[]) => items.filter((item) => !item.free).length;

/** What the purchase unlocks, counted from the real course content. */
export function offerPoints(): Bi[] {
  const words = VOCAB_DECKS.filter((deck) => !deck.free).reduce((sum, deck) => sum + deck.cards.length, 0);
  return [
    [`Все уроки от A1 до C2: ${LESSONS.length}, из них закрытых сейчас — ${paid(LESSONS)}`, `A1-ден C2-ге дейінгі барлық ${LESSONS.length} сабақ — тағы ${paid(LESSONS)} жабық сабақ`],
    [`Reading и Listening: ещё ${paid(READING_SETS) + paid(LISTENING_SETS)} ${ruForm(paid(READING_SETS) + paid(LISTENING_SETS), RU_TASK)} с разбором каждой ошибки`, `Reading және Listening: әр қатесі талданған тағы ${paid(READING_SETS) + paid(LISTENING_SETS)} тапсырма`],
    [`Writing: ещё ${paid(WRITING_TASKS)} ${ruForm(paid(WRITING_TASKS), RU_TASK)} с образцовыми ответами`, `Writing: үлгі жауаптары бар тағы ${paid(WRITING_TASKS)} тапсырма`],
    [`Speaking: ещё ${paid(SPEAKING_TOPICS)} ${ruForm(paid(SPEAKING_TOPICS), RU_TOPIC)} всех трёх частей`, `Speaking: үш бөлімнің тағы ${paid(SPEAKING_TOPICS)} тақырыбы`],
    ['AI-экзаменатор без лимита: Writing и Speaking по четырём критериям', 'Шектеусіз AI-емтихан алушы: Writing мен Speaking төрт критерий бойынша'],
    [`Словарь: ещё ${words} ${ruForm(words, RU_WORD)} с интервальным повторением`, `Сөздік: аралықпен қайталанатын тағы ${words} сөз`],
  ];
}

export function IeltsOffer({
  access, checking, onCheck,
}: {
  access: IeltsAccess;
  checking: boolean;
  onCheck: () => void;
}) {
  const { t } = useIeltsLang();
  const [copied, setCopied] = useState(false);
  const email = auth.currentUser?.email || '';
  const price = formatPrice(IELTS_PRICE_KZT);
  const message = t([
    `Здравствуйте! Я оплатил(а) курс IELTS в UBT SQUAD (${price}). Мой e-mail в приложении: ${email || '…'}`,
    `Сәлеметсіз бе! Мен UBT SQUAD-тағы IELTS курсына төлем жасадым (${price}). Қолданбадағы e-mail: ${email || '…'}`,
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

  return (
    <section className="il-paper il-offer" data-tone="pink" aria-labelledby="il-offer-title">
      <div className="il-stack--lg">
        <p className="b-kicker">{t(['Полный курс', 'Толық курс'])}</p>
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
            `Бесплатно остаются диагностика, личный план, ${LESSONS.length - paid(LESSONS)} ${ruForm(LESSONS.length - paid(LESSONS), RU_LESSON)}, первые задания каждого тренажёра, калькулятор баллов и ${IELTS_FREE_AI_CHECKS} ${ruForm(IELTS_FREE_AI_CHECKS, RU_CHECK)} AI-экзаменатора.`,
            `Диагностика, жеке жоспар, ${LESSONS.length - paid(LESSONS)} сабақ, әр тренажёрдің алғашқы тапсырмалары, балл калькуляторы және AI-емтихан алушының ${IELTS_FREE_AI_CHECKS} тексеруі тегін қалады.`,
          ])}
        </p>
      </div>

      <div className="il-pay">
        <div className="il-price">
          {price}
          <small>{t(['один раз · доступ без срока', 'бір рет · мерзімсіз қолжетімділік'])}</small>
        </div>
        <ol>
          <li>{t([`Переведи ${price} на Kaspi`, `Kaspi-ге ${price} аудар`])}</li>
          <li>{t(['Отправь чек в WhatsApp и укажи e-mail из приложения', 'Чекті WhatsApp-қа жіберіп, қолданбадағы e-mail-ді көрсет'])}</li>
          <li>{t(['Куратор откроет доступ вручную — нажми «Проверить доступ»', 'Куратор қолжетімділікті қолмен ашады — «Қолжетімділікті тексеру» батырмасын бас'])}</li>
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
  );
}
