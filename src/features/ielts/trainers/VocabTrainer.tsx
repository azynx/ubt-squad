import React, { useMemo, useState } from 'react';
import { Check, RotateCcw, Volume2, X } from 'lucide-react';
import { VOCAB_DECKS, VOCAB_INTERVALS } from '../data/vocab';
import { RU_WORD, ruForm, useIeltsLang } from '../i18n';
import { addDays, today } from '../progress';
import { speakText } from '../speech';
import type { IeltsProgress, VocabCard, VocabDeck } from '../types';
import { FreeChip, LockChip, TopBar } from '../ui';
import type { TrainerProps } from './shared';

const isDue = (progress: IeltsProgress, card: VocabCard, day: string) => {
  const state = progress.vocab[card.id];
  return !state || state.due <= day;
};

const learned = (progress: IeltsProgress, deck: VocabDeck) => deck.cards.filter((card) => (progress.vocab[card.id]?.box ?? 0) >= 3).length;

function VocabSession({ deck, progress, update, onExit }: { deck: VocabDeck; onExit: () => void } & Pick<TrainerProps, 'progress' | 'update'>) {
  const { t, lang } = useIeltsLang();
  // The queue is fixed when the session starts; "again" cards return to its end.
  const [queue, setQueue] = useState<VocabCard[]>(() => {
    const day = today();
    const due = deck.cards.filter((card) => isDue(progress, card, day));
    return due.length ? due : deck.cards;
  });
  const [flipped, setFlipped] = useState(false);
  const [known, setKnown] = useState(0);
  const [seen, setSeen] = useState(0);
  const card = queue[0];

  const answer = (knew: boolean) => {
    if (!card) return;
    const day = today();
    update((current) => {
      const box = knew ? Math.min(5, (current.vocab[card.id]?.box ?? 0) + 1) : 1;
      return {
        ...current,
        xp: current.xp + (knew ? 1 : 0),
        vocab: { ...current.vocab, [card.id]: { box, due: knew ? addDays(day, VOCAB_INTERVALS[box]) : day } },
      };
    });
    setSeen((count) => count + 1);
    if (knew) setKnown((count) => count + 1);
    setQueue((current) => (knew ? current.slice(1) : [...current.slice(1), card]));
    setFlipped(false);
  };

  if (!card) {
    return (
      <div className="il-view">
        <TopBar onBack={onExit} label={t(['Все колоды', 'Барлық колода'])} />
        <section className="il-paper il-stack--lg il-player" data-tone="green">
          <h1 className="il-card-title">{t(['Колода пройдена', 'Колода өтілді'])}</h1>
          <p className="il-rich">
            {t([
              `Показано карточек: ${seen}, из них сразу вспомнил: ${known}. Слова вернутся через несколько дней — именно тогда, когда начнут забываться.`,
              `Көрсетілген карточка: ${seen}, оның бірден есіңе түскені: ${known}. Сөздер бірнеше күннен кейін қайта келеді — дәл ұмытыла бастағанда.`,
            ])}
          </p>
          <div className="il-btn-row">
            <button type="button" className="b-btn" onClick={onExit}>{t(['К колодам', 'Колодаларға'])}</button>
          </div>
        </section>
      </div>
    );
  }

  const box = progress.vocab[card.id]?.box ?? 0;

  return (
    <div className="il-view">
      <TopBar onBack={onExit} label={t(['Все колоды', 'Барлық колода'])}>
        <span className="il-chip il-chip--paper">{t(['Осталось', 'Қалды'])}: {queue.length}</span>
      </TopBar>

      <div className="il-player">
        <div className="il-between">
          <p className="b-kicker">{t(deck.title)} · {deck.cefr}</p>
          <div className="il-boxes" aria-label={t([`Уровень запоминания ${box} из 5`, `Есте сақтау деңгейі: ${box} / 5`])}>
            {[1, 2, 3, 4, 5].map((step) => <i key={step} data-on={step <= box} />)}
          </div>
        </div>

        <button type="button" className="il-paper il-flash" data-tone={deck.tone} data-flip={flipped} key={card.id} onClick={() => setFlipped((value) => !value)} aria-live="polite">
          <span className="il-flash-word" lang="en">{card.en}</span>
          {flipped ? (
            <>
              <span className="il-flash-tr">{lang === 'ru' ? card.ru : card.kk}</span>
              <span className="il-muted">{lang === 'ru' ? card.kk : card.ru}</span>
              <span className="il-flash-ex" lang="en">{card.example}</span>
            </>
          ) : (
            <span className="il-muted">{t(['Вспомни перевод и нажми на карточку', 'Аудармасын есіңе түсіріп, карточканы бас'])}</span>
          )}
        </button>

        <div className="il-foot">
          <button type="button" className="il-link" onClick={() => speakText(card.en, { rate: 0.9 })}>
            <Volume2 size={15} aria-hidden="true" style={{ verticalAlign: -2, marginRight: 6 }} />
            {t(['Произношение', 'Айтылуы'])}
          </button>
          {flipped ? (
            <div className="il-btn-row">
              <button type="button" className="b-btn b-btn--paper" onClick={() => answer(false)}>
                <X size={18} aria-hidden="true" /> {t(['Не вспомнил', 'Есіме түспеді'])}
              </button>
              <button type="button" className="b-btn b-btn--green" onClick={() => answer(true)}>
                <Check size={18} aria-hidden="true" /> {t(['Знаю', 'Білемін'])}
              </button>
            </div>
          ) : (
            <button type="button" className="b-btn" onClick={() => setFlipped(true)}>{t(['Показать перевод', 'Аудармасын көрсету'])}</button>
          )}
        </div>
      </div>
    </div>
  );
}

export function VocabTrainer({ access, progress, update, onBack, onLocked }: TrainerProps) {
  const { t } = useIeltsLang();
  const [active, setActive] = useState<VocabDeck | null>(null);
  const day = today();
  const total = useMemo(() => VOCAB_DECKS.reduce((sum, deck) => sum + deck.cards.length, 0), []);
  const totalLearned = VOCAB_DECKS.reduce((sum, deck) => sum + learned(progress, deck), 0);

  if (active) return <VocabSession key={active.id} deck={active} progress={progress} update={update} onExit={() => setActive(null)} />;

  return (
    <div className="il-view">
      <TopBar onBack={onBack} label="IELTS" />
      <div className="il-stack">
        <h1 className="il-h2">{t(['Словарь', 'Сөздік'])}</h1>
        <p className="il-lead">
          {t([
            'Карточки от A1 до C2 с переводом на русский и казахский. Слово, которое ты знаешь, возвращается всё реже; забытое — в тот же день.',
            'A1-ден C2-ге дейінгі орысша және қазақша аудармасы бар карточкалар. Білетін сөзің сирегірек қайтады; ұмытқаның — сол күні.',
          ])}
        </p>
        <p className="il-muted">
          {t([`Выучено слов: ${totalLearned} из ${total}`, `Жатталған сөз: ${totalLearned} / ${total}`])}
        </p>
      </div>
      <div className="il-setlist">
        {VOCAB_DECKS.map((deck) => {
          const open = access || !!deck.free;
          const due = deck.cards.filter((card) => isDue(progress, card, day)).length;
          const done = learned(progress, deck);
          return (
            <button key={deck.id} type="button" className="il-set" data-tone={deck.tone} onClick={() => (open ? setActive(deck) : onLocked())}>
              <div className="il-row">
                <span className="il-chip il-chip--tone">{deck.cefr}</span>
                {deck.free ? <FreeChip t={t} /> : !access && <LockChip t={t} />}
              </div>
              <strong>{t(deck.title)}</strong>
              <span className="il-muted">
                {deck.cards.length} {t([ruForm(deck.cards.length, RU_WORD), 'сөз'])} · {t(['выучено', 'жатталды'])} {done}
                {open && due > 0 ? ` · ${t(['на сегодня', 'бүгінге'])} ${due}` : ''}
              </span>
              <div className="il-bar il-bar--dark"><i style={{ width: `${(done / deck.cards.length) * 100}%` }} /></div>
              {open && due === 0 && (
                <span className="il-muted">
                  <RotateCcw size={13} aria-hidden="true" style={{ verticalAlign: -2, marginRight: 6 }} />
                  {t(['Сегодня повторять нечего — можно пройти всю колоду', 'Бүгін қайталайтын сөз жоқ — колоданы түгел өтуге болады'])}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
