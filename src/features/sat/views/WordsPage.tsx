import React, { useState } from 'react';
import { Volume2 } from 'lucide-react';
import { WORD_LIST, type Word } from '../data/vocab';
import { useSatText } from '../i18n';
import { rateCard } from '../progress';
import type { SatProgress } from '../types';
import type { UpdateSat } from '../useSatProgress';
import { MarginNote } from '../ui/Rex';

const ROUND = 10;
const MASTERED_BOX = 4;

function speak(word: string) {
  const voice = window.speechSynthesis;
  if (!voice) return;
  voice.cancel();
  const utterance = new SpeechSynthesisUtterance(word);
  utterance.lang = 'en-US';
  utterance.rate = 0.85;
  voice.speak(utterance);
}

function dealRound(progress: SatProgress): Word[] {
  const now = Date.now();
  // Cards that are due come before new words.
  const due = WORD_LIST.filter((word) => progress.cards[word.word] && progress.cards[word.word].due <= now);
  const fresh = WORD_LIST.filter((word) => !progress.cards[word.word]).sort(() => Math.random() - 0.5);
  return [...due, ...fresh].slice(0, ROUND);
}

export function WordsPage({ progress, update }: { progress: SatProgress; update: UpdateSat }) {
  const { t, lang } = useSatText();
  const [queue, setQueue] = useState<Word[]>(() => dealRound(progress));
  const [shown, setShown] = useState(false);
  const word = queue[0];

  const rate = (knew: boolean) => {
    update((current) => ({ ...current, cards: { ...current.cards, [word.word]: rateCard(current.cards[word.word], knew) } }));
    setQueue(knew ? queue.slice(1) : [...queue.slice(1), word]);
    setShown(false);
  };

  const boxes = WORD_LIST.map((item) => progress.cards[item.word]?.box);
  const mastered = boxes.filter((box) => box !== undefined && box >= MASTERED_BOX).length;
  const learning = boxes.filter((box) => box !== undefined && box < MASTERED_BOX).length;

  return (
    <div className="st-page">
      <header className="st-page-head">
        <h2>{t('wordsTitle')}</h2>
        <p>
          <b>{mastered}</b> {t('mastered')}, <b>{learning}</b> {t('learning')}, <b>{WORD_LIST.length - mastered - learning}</b> {t('newWords')}
        </p>
      </header>

      {word ? (
        <div className="st-flash" data-shown={shown}>
          <div className="st-flash-card" lang="en">
            <p className="st-flash-word">{word.word}</p>
            <p className="st-flash-part">{word.part}</p>
            <button type="button" className="st-icon" onClick={() => speak(word.word)} aria-label={t('listen')}><Volume2 aria-hidden="true" /></button>
            {shown && (
              <div className="st-flash-back">
                <p className="st-flash-meaning">{word.meaning}</p>
                {/* The translation follows the hint language; in English mode both are shown. */}
                <p className="st-muted">
                  {lang !== 'kk' && <span lang="ru">{word.ru}</span>}
                  {lang === 'en' && ' / '}
                  {lang !== 'ru' && <span lang="kk">{word.kk}</span>}
                </p>
                <p className="st-hand">{word.example}</p>
              </div>
            )}
          </div>
          <div className="st-actions">
            {shown ? (
              <>
                <button type="button" className="st-btn st-btn--plain" onClick={() => rate(false)}>{t('again')}</button>
                <button type="button" className="st-btn" onClick={() => rate(true)}>{t('knew')}</button>
              </>
            ) : (
              <button type="button" className="st-btn" onClick={() => setShown(true)}>{t('showMeaning')}</button>
            )}
          </div>
        </div>
      ) : (
        <div className="st-flash-done">
          <MarginNote text={t('wordsDone')} mood="proud" size={130} />
          {dealRound(progress).length > 0 && (
            <button type="button" className="st-btn" onClick={() => setQueue(dealRound(progress))}>{t('start')}</button>
          )}
        </div>
      )}
    </div>
  );
}
