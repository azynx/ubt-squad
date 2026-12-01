import React, { useMemo, useState } from 'react';
import { BookmarkCheck, Check, RotateCcw, Volume2, X } from 'lucide-react';
import { WordBankPanel } from '../components/WordStudyUI';
import { VOCAB_DECKS, VOCAB_INTERVALS } from '../data/vocab';
import { RU_WORD, ruForm, useIeltsLang } from '../i18n';
import { addDays, today } from '../progress';
import { speakText } from '../speech';
import type { Bi, Cefr, IeltsProgress, Tone, VocabCard, VocabDeck } from '../types';
import { FreeChip, LockChip, TopBar } from '../ui';
import { useWordBank } from '../wordBank';
import type { TrainerProps } from './shared';
import { PaidItem } from '../PaidItem';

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

const LEVELS: Array<{ cefr: Cefr; tone: Tone; name: Bi }> = [
  { cefr: 'A1', tone: 'yellow', name: ['Первые шаги', 'Алғашқы қадамдар'] },
  { cefr: 'A2', tone: 'pink', name: ['Повседневный английский', 'Күнделікті ағылшын'] },
  { cefr: 'B1', tone: 'orange', name: ['Самостоятельный уровень', 'Өз бетінше деңгей'] },
  { cefr: 'B2', tone: 'blue', name: ['Уверенный английский', 'Сенімді ағылшын'] },
  { cefr: 'C1', tone: 'green', name: ['Продвинутый английский', 'Жоғары деңгей'] },
  { cefr: 'C2', tone: 'yellow', name: ['Мастерство', 'Шеберлік'] },
];

/** Inside a level the «A1:» / «Тема:» prefixes repeat what the screen already says. */
const shortTitle = (title: string) => {
  const rest = title.replace(/^[ABC][12]:\s*/, '').replace(/^(Тема|Тақырып):\s*/, '');
  return rest.charAt(0).toUpperCase() + rest.slice(1);
};

export function VocabTrainer({ access, progress, update, onBack, onLocked }: TrainerProps) {
  const { t } = useIeltsLang();
  const [active, setActive] = useState<VocabDeck | null>(null);
  const [level, setLevel] = useState<Cefr | null>(null);
  const [showPersonalBank, setShowPersonalBank] = useState(false);
  const wordBank = useWordBank((pts) => update((cur) => ({ ...cur, xp: cur.xp + pts })));
  const day = today();
  const total = useMemo(() => VOCAB_DECKS.reduce((sum, deck) => sum + deck.cards.length, 0), []);
  const totalLearned = VOCAB_DECKS.reduce((sum, deck) => sum + learned(progress, deck), 0);
  const wordsLabel = (n: number) => `${n} ${t([ruForm(n, RU_WORD), 'сөз'])}`;

  if (showPersonalBank) {
    return (
      <div className="il-view">
        <TopBar onBack={() => setShowPersonalBank(false)} label={t(['Словарь', 'Сөздік'])} />
        <WordBankPanel
          words={wordBank.savedList}
          onRemove={wordBank.removeWord}
          onUpdateMarker={wordBank.updateWordMarker}
          onReview={wordBank.reviewWord}
          onBack={() => setShowPersonalBank(false)}
        />
      </div>
    );
  }

  if (active) return (
    <PaidItem key={active.id} pack="vocab" item={active} onBack={() => setActive(null)} onLocked={onLocked}>
      {(full) => <VocabSession deck={full} progress={progress} update={update} onExit={() => setActive(null)} />}
    </PaidItem>
  );

  if (level) {
    const info = LEVELS.find((item) => item.cefr === level)!;
    const decks = VOCAB_DECKS.filter((deck) => deck.cefr === level);
    const words = decks.reduce((sum, deck) => sum + deck.cards.length, 0);
    const done = decks.reduce((sum, deck) => sum + learned(progress, deck), 0);
    return (
      <div className="il-view">
        <TopBar onBack={() => setLevel(null)} label={t(['Все уровни', 'Барлық деңгей'])} />
        <div className="il-stack">
          <p className="b-kicker">{t(['Словарь', 'Сөздік'])} · {level}</p>
          <h1 className="il-h2">{level} · {t(info.name)}</h1>
          <p className="il-muted">
            {t([`Тем: ${decks.length} · ${wordsLabel(words)} · выучено ${done}`, `Тақырып: ${decks.length} · ${wordsLabel(words)} · жатталды ${done}`])}
          </p>
        </div>
        <div className="il-setlist">
          {decks.map((deck) => {
            const open = access || !!deck.free;
            const due = deck.cards.filter((card) => isDue(progress, card, day)).length;
            const learnedHere = learned(progress, deck);
            return (
              <button key={deck.id} type="button" className="il-set" data-tone={deck.tone} onClick={() => (open ? setActive(deck) : onLocked())}>
                <div className="il-row">
                  <span className="il-chip il-chip--tone">{deck.cards.length}</span>
                  {deck.free ? <FreeChip t={t} /> : !access && <LockChip t={t} />}
                </div>
                <strong>{shortTitle(t(deck.title))}</strong>
                <span className="il-muted">
                  {wordsLabel(deck.cards.length)} · {t(['выучено', 'жатталды'])} {learnedHere}
                  {open && due > 0 ? ` · ${t(['на сегодня', 'бүгінге'])} ${due}` : ''}
                </span>
                <div className="il-bar il-bar--dark"><i style={{ width: `${(learnedHere / deck.cards.length) * 100}%` }} /></div>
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

  return (
    <div className="il-view">
      <TopBar onBack={onBack} label="IELTS" />
      <div className="il-stack">
        <h1 className="il-h2">{t(['Словарь', 'Сөздік'])}</h1>
        <p className="il-lead">
          {t([
            'Выбери уровень, внутри — темы. Карточки с переводом на русский и казахский: знакомое слово возвращается всё реже, забытое — в тот же день.',
            'Деңгейді таңда, ішінде — тақырыптар. Орысша және қазақша аудармасы бар карточкалар: таныс сөз сирегірек қайтады, ұмытқаның — сол күні.',
          ])}
        </p>
        <p className="il-muted">
          {t([`Выучено слов: ${totalLearned} из ${total}`, `Жатталған сөз: ${totalLearned} / ${total}`])}
        </p>
      </div>
      <div className="il-setlist">
        <button
          type="button"
          className="il-set il-vocab-level"
          data-tone="green"
          onClick={() => setShowPersonalBank(true)}
        >
          <div className="il-row">
            <span className="il-chip il-chip--tone">
              <BookmarkCheck size={13} aria-hidden="true" /> {wordBank.savedCount}
            </span>
            <FreeChip t={t} />
          </div>
          <strong>{t(['Мой Банк Слов (Кино, Мультфильмы и Песни)', 'Менің сөз қорым (Кино, Мультфильм және Әндер)'])}</strong>
          <span className="il-muted">
            {wordBank.savedCount > 0
              ? t([`Сохранено слов: ${wordBank.savedCount} · Карточки с пастельными маркерами`, `Сақталған сөз: ${wordBank.savedCount} · Пастель маркерлі карточкалар`])
              : t(['Выделяй слова в фильмах, мультфильмах и SQUAD Songs — они появятся здесь', 'Фильм, мультфильм мен SQUAD Songs-та сөз белгілесең, осында жиналады'])}
          </span>
        </button>

        {LEVELS.map((item) => {
          const decks = VOCAB_DECKS.filter((deck) => deck.cefr === item.cefr);
          if (!decks.length) return null;
          const words = decks.reduce((sum, deck) => sum + deck.cards.length, 0);
          const done = decks.reduce((sum, deck) => sum + learned(progress, deck), 0);
          const free = decks.filter((deck) => deck.free).length;
          return (
            <button key={item.cefr} type="button" className="il-set il-vocab-level" data-tone={item.tone} onClick={() => setLevel(item.cefr)}>
              <div className="il-row">
                <span className="il-chip il-chip--tone">{item.cefr}</span>
                {free > 0 && !access && <FreeChip t={t} />}
              </div>
              <strong>{t(item.name)}</strong>
              <span className="il-muted">
                {t([`${decks.length} ${ruForm(decks.length, ['тема', 'темы', 'тем'])}`, `${decks.length} тақырып`])} · {wordsLabel(words)} · {t(['выучено', 'жатталды'])} {done}
              </span>
              <div className="il-bar il-bar--dark"><i style={{ width: `${(done / words) * 100}%` }} /></div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
