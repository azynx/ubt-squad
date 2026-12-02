// Reusable Pastel Marker Toolbar, Interactive Click-Any-Word Line,
// KZ+RU+Example Word Inspector Card, and Personal Word Bank Studio.
import React, { useMemo, useState } from 'react';
import {
  BookmarkCheck,
  BookmarkPlus,
  BookOpen,
  Check,
  Eraser,
  Globe,
  Highlighter,
  MousePointerClick,
  Play,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
  Volume2,
  X,
} from 'lucide-react';
import type { WordGloss } from '../data/cinema/types';
import type { ResolvedWord } from '../data/wordLexicon';
import { useIeltsLang } from '../i18n';
import { speakText } from '../speech';
import type { LiveTranslationResult } from '../translateService';
import {
  MARKER_BY_ID,
  MARKERS,
  normalizeWordKey,
  type MarkerColor,
  type SavedWord,
  type WordSourceKind,
} from '../wordBank';
import './wordStudy.css';

export interface WordTokenPart {
  raw: string;
  before: string;
  word: string;
  after: string;
  clickable: boolean;
}

/** Splits an English line into clickable word tokens while preserving punctuation. */
export function tokenizeEnglishLine(text: string): WordTokenPart[] {
  return text
    .split(/(\s+)/)
    .filter((chunk) => chunk.length > 0)
    .map((chunk) => {
      if (/^\s+$/.test(chunk)) {
        return { raw: chunk, before: chunk, word: '', after: '', clickable: false };
      }
      const clean = chunk.replace(/[{}]/g, '');
      const m = clean.match(/^([^A-Za-z0-9']*)([A-Za-z][A-Za-z'’-]*[A-Za-z]|[A-Za-z])([^A-Za-z0-9']*)$/);
      if (!m) {
        return { raw: clean, before: clean, word: '', after: '', clickable: false };
      }
      return { raw: clean, before: m[1], word: m[2], after: m[3], clickable: true };
    });
}

// ---------- Marker Toolbar ----------

export function MarkerToolbar({
  activeMarker,
  onPickMarker,
  brushMode,
  onToggleBrush,
  savedCount,
  onOpenBank,
}: {
  activeMarker: MarkerColor | null;
  onPickMarker: (m: MarkerColor | null) => void;
  brushMode: boolean;
  onToggleBrush: (next: boolean) => void;
  savedCount: number;
  onOpenBank: () => void;
}) {
  const { t } = useIeltsLang();
  return (
    <div className="ws-toolbar" role="region" aria-label={t(['Инструменты маркера и словаря', 'Маркер және сөздік құралдары'])}>
      <div className="ws-toolbar-group">
        <button
          type="button"
          className="ws-mode-pill"
          aria-pressed={!brushMode}
          onClick={() => onToggleBrush(false)}
        >
          <MousePointerClick size={14} aria-hidden="true" />
          {t(['Перевод по клику', 'Сөзді басып аудару'])}
        </button>
        <button
          type="button"
          className="ws-mode-pill"
          aria-pressed={brushMode}
          onClick={() => {
            if (!activeMarker) onPickMarker('butter');
            onToggleBrush(true);
          }}
        >
          <Highlighter size={14} aria-hidden="true" />
          {t(['Быстрый маркер', 'Жылдам маркер'])}
        </button>

        <div className="ws-swatches" role="group" aria-label={t(['Цвет маркера', 'Маркер түсі'])}>
          {MARKERS.map((m) => (
            <button
              key={m.id}
              type="button"
              className="ws-swatch"
              style={{ background: m.swatch }}
              title={`${t(m.label)}`}
              aria-label={t(m.label)}
              aria-pressed={activeMarker === m.id}
              onClick={() => {
                onPickMarker(m.id);
                onToggleBrush(true);
              }}
            />
          ))}
          <button
            type="button"
            className="ws-swatch ws-swatch--erase"
            title={t(['Стереть маркер', 'Маркерді өшіру'])}
            aria-label={t(['Стереть маркер', 'Маркерді өшіру'])}
            aria-pressed={brushMode && activeMarker === null}
            onClick={() => {
              onPickMarker(null);
              onToggleBrush(true);
            }}
          >
            <Eraser size={14} aria-hidden="true" />
          </button>
        </div>
      </div>

      <button type="button" className="ws-bank-btn" onClick={onOpenBank}>
        <BookOpen size={14} aria-hidden="true" />
        {t(['Мой Банк Слов', 'Менің сөз қорым'])} ({savedCount})
      </button>
    </div>
  );
}

// ---------- Interactive English Line ----------

export function InteractiveLine({
  sourceId,
  lineIdx,
  text,
  highlights,
  selectedTokenKey,
  isSaved,
  onWordClick,
}: {
  sourceId: string;
  lineIdx: number;
  text: string;
  highlights: Record<string, MarkerColor>;
  selectedTokenKey: string | null;
  isSaved: (w: string) => boolean;
  onWordClick: (tokenKey: string, word: string, lineText: string) => void;
}) {
  const parts = useMemo(() => tokenizeEnglishLine(text), [text]);
  let wordCounter = 0;

  return (
    <span lang="en">
      {parts.map((part, idx) => {
        if (!part.clickable) return <React.Fragment key={idx}>{part.before}</React.Fragment>;
        const tokenIndex = wordCounter++;
        const tokenKey = `${sourceId}:${lineIdx}:${tokenIndex}`;
        const marker = highlights[tokenKey];
        const saved = isSaved(part.word);
        const active = selectedTokenKey === tokenKey;
        return (
          <React.Fragment key={idx}>
            {part.before}
            <button
              type="button"
              className="ws-word"
              data-marker={marker || undefined}
              data-saved={saved || undefined}
              data-active={active || undefined}
              onClick={(e) => {
                e.stopPropagation();
                onWordClick(tokenKey, part.word, text.replace(/[{}]/g, ''));
              }}
            >
              {part.word}
            </button>
            {part.after}
          </React.Fragment>
        );
      })}
    </span>
  );
}

// ---------- Word Inspector Card (KZ + RU + Example + Pastel Markers + Save) ----------

export function WordInspectorCard({
  resolved,
  tokenKey,
  currentMarker,
  saved,
  sourceKind,
  sourceId,
  sourceTitle,
  glossaryHints,
  onPickGlossaryWord,
  onSetHighlight,
  onSaveWord,
  onRemoveWord,
  onClose,
  onResumePlayback,
}: {
  resolved: (ResolvedWord & Partial<LiveTranslationResult>) | null;
  tokenKey: string | null;
  currentMarker: MarkerColor | null;
  saved: boolean;
  sourceKind: WordSourceKind;
  sourceId: string;
  sourceTitle: string;
  glossaryHints?: WordGloss[];
  onPickGlossaryWord?: (g: WordGloss) => void;
  onSetHighlight: (tokenKey: string, color: MarkerColor | null) => void;
  onSaveWord: (entry: Omit<SavedWord, 'id' | 'addedAt' | 'box'>) => void;
  onRemoveWord: (idOrWord: string) => void;
  onClose?: () => void;
  onResumePlayback?: () => void;
}) {
  const { t } = useIeltsLang();

  if (!resolved) {
    return (
      <aside className="ws-inspector" aria-label={t(['Google Переводчик слов', 'Google Сөз аудармашы'])}>
        <div className="ws-insp-head">
          <div>
            <span className="ws-gt-badge">
              <Globe size={12} aria-hidden="true" /> Google Translate · LIVE (KZ + RU)
            </span>
            <h3 style={{ margin: '8px 0 0', fontSize: 18, fontWeight: 800 }}>
              {t(['Нажми на любое слово в субтитрах', 'Субтитрдегі кез келген сөзді бас'])}
            </h3>
          </div>
          <Sparkles size={20} style={{ color: '#e8b959', flex: 'none' }} aria-hidden="true" />
        </div>
        <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.55, color: 'var(--cm-muted, #625b50)' }}>
          {t([
            'Плеер сам встанет на паузу, мгновенно переведёт слово и всю текущую фразу через Google Переводчик (қазақша + русский), покажет синонимы и сохранит в Банк Слов.',
            'Плеер өзі кідіріп, Google Аудармашы арқылы сөзді де, бүкіл сөйлемді де қазақша және орысша аударып береді, синонимдерін көрсетіп Сөздік қорға сақтайды.',
          ])}
        </p>

        {glossaryHints && glossaryHints.length > 0 && (
          <div style={{ display: 'grid', gap: 8 }}>
            <span className="ws-marker-row-label">
              {t(['Ключевые слова (нажми для перевода)', 'Басты сөздер (аудару үшін бас)'])}
            </span>
            <div className="ws-marker-chips">
              {glossaryHints.slice(0, 8).map((g) => (
                <button
                  key={g.en}
                  type="button"
                  className="ws-mode-pill"
                  onClick={() => onPickGlossaryWord?.(g)}
                >
                  <span lang="en">{g.en}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </aside>
    );
  }

  const chosenColor: MarkerColor = currentMarker ?? 'butter';
  const showLemma = normalizeWordKey(resolved.lemma) !== normalizeWordKey(resolved.surface);
  const dictRu = resolved.dictRu?.filter((s) => s.toLowerCase() !== resolved.ru.toLowerCase()).slice(0, 5) ?? [];
  const dictKk = resolved.dictKk?.filter((s) => s.toLowerCase() !== resolved.kk.toLowerCase()).slice(0, 4) ?? [];

  return (
    <aside className="ws-inspector" aria-live="polite" aria-label={t(['Карточка слова', 'Сөз карточкасы'])}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
        <span className="ws-gt-badge" data-live={resolved.provider === 'google' || undefined}>
          <Globe size={12} aria-hidden="true" />
          {resolved.loading
            ? t(['Google Переводчик…', 'Google Аудармашы…'])
            : resolved.provider === 'google'
              ? 'Google Translate · LIVE'
              : t(['Словарь IELTS · KZ + RU', 'IELTS Сөздік · KZ + RU'])}
        </span>
        {onResumePlayback && (
          <button
            type="button"
            className="ws-mode-pill"
            style={{ minHeight: 28, padding: '0 10px', fontSize: 11.5 }}
            onClick={onResumePlayback}
          >
            <Play size={11} aria-hidden="true" /> {t(['Продолжить', 'Жалғастыру'])}
          </button>
        )}
      </div>

      <div className="ws-insp-head">
        <div>
          <div className="ws-insp-word" lang="en">{resolved.surface}</div>
          <div className="ws-insp-sub">
            {showLemma && (
              <span lang="en">→ <b>{resolved.lemma}</b></span>
            )}
            <span className="ws-pos-badge">{resolved.pos}</span>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          <button
            type="button"
            className="ws-audio-btn"
            aria-label={t(['Произнести слово', 'Сөзді тыңдау'])}
            onClick={() => speakText(resolved.surface, { rate: 0.88 })}
          >
            <Volume2 size={17} aria-hidden="true" />
          </button>
          {onClose && (
            <button
              type="button"
              className="ws-audio-btn"
              aria-label={t(['Закрыть', 'Жабу'])}
              onClick={onClose}
            >
              <X size={16} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      <div className="ws-tr-grid">
        <div className="ws-tr-box ws-tr-box--kz">
          <span className="ws-tr-lang">🇰🇿 Қазақша</span>
          <span className="ws-tr-val">{resolved.kk}</span>
          {dictKk.length > 0 && (
            <span style={{ fontSize: 11.5, color: 'var(--cm-muted, #6a6257)', fontWeight: 600 }}>
              {dictKk.join(' · ')}
            </span>
          )}
        </div>
        <div className="ws-tr-box ws-tr-box--ru">
          <span className="ws-tr-lang">🇷🇺 Русский</span>
          <span className="ws-tr-val">{resolved.ru}</span>
          {dictRu.length > 0 && (
            <span style={{ fontSize: 11.5, color: 'var(--cm-muted, #6a6257)', fontWeight: 600 }}>
              {dictRu.join(' · ')}
            </span>
          )}
        </div>
      </div>

      <div className="ws-example">
        <div className="ws-example-head">
          <span>{t(['Контекст / Пример', 'Контекст / Мысал'])}</span>
          <button
            type="button"
            className="ws-mode-pill"
            style={{ minHeight: 26, padding: '0 8px', fontSize: 11 }}
            onClick={() => speakText(resolved.example, { rate: 0.9 })}
          >
            <Volume2 size={12} aria-hidden="true" /> {t(['Слушать', 'Тыңдау'])}
          </button>
        </div>
        <p lang="en">“{resolved.example}”</p>
        {(resolved.sentenceKk || resolved.sentenceRu) && (
          <div style={{ display: 'grid', gap: 3, marginTop: 4, paddingTop: 6, borderTop: '1px dashed var(--cm-border, #d8cebd)', fontSize: 12.5, color: 'var(--cm-muted, #625b50)', fontWeight: 600 }}>
            {resolved.sentenceKk && <span>🇰🇿 {resolved.sentenceKk}</span>}
            {resolved.sentenceRu && <span>🇷🇺 {resolved.sentenceRu}</span>}
          </div>
        )}
      </div>

      {resolved.ieltsTip && (
        <div className="ws-ielts-tip">
          ✨ <b>IELTS Tip:</b> {resolved.ieltsTip}
        </div>
      )}

      {tokenKey && (
        <div className="ws-marker-row">
          <span className="ws-marker-row-label">{t(['Подчеркнуть маркером', 'Маркермен белгілеу'])}</span>
          <div className="ws-marker-chips">
            {MARKERS.map((m) => (
              <button
                key={m.id}
                type="button"
                className="ws-marker-chip"
                style={{ background: m.swatch, color: m.ink }}
                aria-pressed={currentMarker === m.id}
                onClick={() => onSetHighlight(tokenKey, currentMarker === m.id ? null : m.id)}
              >
                {t(m.short)}
              </button>
            ))}
            {currentMarker && (
              <button
                type="button"
                className="ws-mode-pill"
                style={{ minHeight: 32 }}
                onClick={() => onSetHighlight(tokenKey, null)}
              >
                <Eraser size={13} aria-hidden="true" /> {t(['Убрать', 'Өшіру'])}
              </button>
            )}
          </div>
        </div>
      )}

      <button
        type="button"
        className="ws-save-btn"
        data-saved={saved || undefined}
        onClick={() => {
          if (saved) {
            onRemoveWord(resolved.lemma || resolved.surface);
          } else {
            onSaveWord({
              en: resolved.surface,
              lemma: resolved.lemma,
              pos: resolved.pos,
              ru: resolved.ru,
              kk: resolved.kk,
              example: resolved.example,
              ieltsTip: resolved.ieltsTip,
              marker: chosenColor,
              sourceKind,
              sourceId,
              sourceTitle,
            });
            if (tokenKey && !currentMarker) {
              onSetHighlight(tokenKey, chosenColor);
            }
          }
        }}
      >
        {saved ? (
          <>
            <BookmarkCheck size={17} aria-hidden="true" />
            {t(['В Банке Слов · Нажми, чтобы убрать', 'Сөздік қорда бар · Алып тастау'])}
          </>
        ) : (
          <>
            <BookmarkPlus size={17} aria-hidden="true" />
            {t(['Добавить в Банк Слов', 'Сөздік қорға қосу'])}
          </>
        )}
      </button>
    </aside>
  );
}

// ---------- Personal Word Bank View (Browse + Filter + Flashcard Practice) ----------

const SOURCE_LABELS: Record<WordSourceKind, [string, string]> = {
  cartoon: ['Мультфильм', 'Мультфильм'],
  movie: ['Фильм', 'Фильм'],
  kdrama: ['K-Дорама', 'K-Дорама'],
  anime: ['Аниме', 'Аниме'],
  song: ['Песня', 'Ән'],
};

export function WordBankPanel({
  words,
  onRemove,
  onUpdateMarker,
  onReview,
  onBack,
}: {
  words: SavedWord[];
  onRemove: (id: string) => void;
  onUpdateMarker: (id: string, m: MarkerColor) => void;
  onReview: (id: string, knew: boolean) => void;
  onBack?: () => void;
}) {
  const { t } = useIeltsLang();
  const [search, setSearch] = useState('');
  const [markerFilter, setMarkerFilter] = useState<'all' | MarkerColor>('all');
  const [sourceFilter, setSourceFilter] = useState<'all' | WordSourceKind>('all');
  const [practicing, setPracticing] = useState(false);
  const [queue, setQueue] = useState<SavedWord[]>([]);
  const [flipped, setFlipped] = useState(false);
  const [known, setKnown] = useState(0);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return words.filter((w) => {
      if (markerFilter !== 'all' && w.marker !== markerFilter) return false;
      if (sourceFilter !== 'all' && w.sourceKind !== sourceFilter) return false;
      if (!q) return true;
      return `${w.en} ${w.lemma} ${w.ru} ${w.kk} ${w.sourceTitle}`.toLowerCase().includes(q);
    });
  }, [words, search, markerFilter, sourceFilter]);

  const startPractice = () => {
    const pool = filtered.length ? filtered : words;
    if (!pool.length) return;
    setQueue([...pool].sort(() => Math.random() - 0.5));
    setFlipped(false);
    setKnown(0);
    setPracticing(true);
  };

  if (practicing) {
    const card = queue[0];
    if (!card) {
      return (
        <section className="ws-bank-wrap">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
            <h2 style={{ margin: 0, fontSize: 22, fontWeight: 800 }}>
              {t(['Тренировка завершена! 🎉', 'Жаттығу аяқталды! 🎉'])}
            </h2>
            <button type="button" className="ws-mode-pill" onClick={() => setPracticing(false)}>
              {t(['К списку слов', 'Сөздер тізіміне'])}
            </button>
          </div>
          <p style={{ margin: 0, color: 'var(--cm-muted, #625b50)', fontWeight: 600 }}>
            {t([`Уверенно вспомнил: ${known} слов.`, `Сенімді есіңе түсіргенің: ${known} сөз.`])}
          </p>
          <div>
            <button type="button" className="ws-bank-btn" onClick={startPractice}>
              <RotateCcw size={14} aria-hidden="true" /> {t(['Повторить ещё раз', 'Тағы қайталау'])}
            </button>
          </div>
        </section>
      );
    }

    const meta = MARKER_BY_ID[card.marker] ?? MARKERS[0];
    return (
      <section className="ws-bank-wrap">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <button type="button" className="ws-mode-pill" onClick={() => setPracticing(false)}>
            ← {t(['Мой Банк Слов', 'Менің сөз қорым'])}
          </button>
          <span className="ws-pos-badge">
            {t(['Осталось', 'Қалды'])}: {queue.length}
          </span>
        </div>

        <button
          type="button"
          className="ws-bank-flash"
          onClick={() => setFlipped((f) => !f)}
        >
          <span className="ws-bank-word-pill" style={{ background: meta.swatch, color: meta.ink }} lang="en">
            {card.lemma || card.en}
          </span>
          <span className="ws-pos-badge">
            {card.pos} · {card.sourceTitle}
          </span>
          {flipped ? (
            <div style={{ display: 'grid', gap: 8, width: '100%', maxWidth: 460 }}>
              <div className="ws-tr-grid">
                <div className="ws-tr-box ws-tr-box--kz">
                  <span className="ws-tr-lang">🇰🇿 Қазақша</span>
                  <span className="ws-tr-val">{card.kk}</span>
                </div>
                <div className="ws-tr-box ws-tr-box--ru">
                  <span className="ws-tr-lang">🇷🇺 Русский</span>
                  <span className="ws-tr-val">{card.ru}</span>
                </div>
              </div>
              <p style={{ margin: 0, fontSize: 14, color: 'var(--cm-muted, #5c554a)' }} lang="en">
                “{card.example}”
              </p>
            </div>
          ) : (
            <p style={{ margin: 0, fontSize: 14, color: 'var(--cm-muted, #625b50)' }}>
              {t(['Вспомни перевод и нажми на карточку', 'Аудармасын есіңе түсіріп, карточканы бас'])}
            </p>
          )}
        </button>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <button type="button" className="ws-mode-pill" onClick={() => speakText(card.lemma || card.en, { rate: 0.88 })}>
            <Volume2 size={14} aria-hidden="true" /> {t(['Произношение', 'Айтылуы'])}
          </button>
          {flipped ? (
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="button"
                className="ws-mode-pill"
                onClick={() => {
                  onReview(card.id, false);
                  setQueue((q) => [...q.slice(1), card]);
                  setFlipped(false);
                }}
              >
                <X size={14} aria-hidden="true" /> {t(['Ещё повторить', 'Тағы қайталау'])}
              </button>
              <button
                type="button"
                className="ws-bank-btn"
                style={{ background: '#a8e8b8', color: '#0f3b1f', borderColor: '#1f5c31' }}
                onClick={() => {
                  onReview(card.id, true);
                  setKnown((k) => k + 1);
                  setQueue((q) => q.slice(1));
                  setFlipped(false);
                }}
              >
                <Check size={14} aria-hidden="true" /> {t(['Знаю!', 'Білемін!'])}
              </button>
            </div>
          ) : (
            <button type="button" className="ws-bank-btn" onClick={() => setFlipped(true)}>
              {t(['Показать перевод', 'Аудармасын көрсету'])}
            </button>
          )}
        </div>
      </section>
    );
  }

  return (
    <section className="ws-bank-wrap" aria-label={t(['Мой Банк Слов', 'Менің сөз қорым'])}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <p className="ws-tr-lang">{t(['Личный словарь · KZ + RU', 'Жеке сөздік · KZ + RU'])}</p>
          <h2 style={{ margin: '4px 0 0', fontSize: 'clamp(22px, 3vw, 28px)', fontWeight: 800 }}>
            {t(['Мой Банк Слов', 'Менің сөз қорым'])} ({words.length})
          </h2>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {words.length > 0 && (
            <button type="button" className="ws-bank-btn" onClick={startPractice}>
              <Sparkles size={14} aria-hidden="true" />
              {t(['Тренировать карточки', 'Карточкамен жаттау'])}
            </button>
          )}
          {onBack && (
            <button type="button" className="ws-mode-pill" onClick={onBack}>
              ← {t(['Назад', 'Артқа'])}
            </button>
          )}
        </div>
      </div>

      {words.length === 0 ? (
        <div style={{ padding: '26px 18px', borderRadius: 16, background: 'var(--cm-card, #ffffff)', border: '1.5px dashed var(--cm-border, #d8cebd)', textAlign: 'center', display: 'grid', gap: 8 }}>
          <strong style={{ fontSize: 16 }}>{t(['Пока здесь пусто', 'Әзірге бос'])}</strong>
          <p style={{ margin: 0, fontSize: 14, color: 'var(--cm-muted, #625b50)' }}>
            {t([
              'Открой любой мультфильм, фильм, дораму или песню и нажми на незнакомое слово — оно сразу сохранится сюда с переводом на казахский, русский и примером!',
              'Кез келген мультфильм, фильм, дорама немесе әнді ашып, бейтаныс сөзді бас — ол қазақша, орысша аудармасымен және мысалымен осында сақталады!',
            ])}
          </p>
        </div>
      ) : (
        <>
          <div className="ws-bank-filters">
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '0 12px', minHeight: 38, borderRadius: 999, border: '1.5px solid var(--cm-border, #dfd5c5)', background: 'var(--cm-card, #ffffff)' }}>
              <Search size={14} aria-hidden="true" style={{ color: 'var(--cm-muted, #625b50)' }} />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t(['Найти слово…', 'Сөз іздеу…'])}
                style={{ border: 0, background: 'transparent', color: 'inherit', font: '600 13.5px/1 var(--b-font-text)', outline: 'none', width: 160 }}
              />
            </label>

            <button
              type="button"
              className="ws-mode-pill"
              aria-pressed={markerFilter === 'all'}
              onClick={() => setMarkerFilter('all')}
            >
              {t(['Все цвета', 'Барлық түс'])}
            </button>
            {MARKERS.map((m) => (
              <button
                key={m.id}
                type="button"
                className="ws-marker-chip"
                style={{ background: m.swatch, color: m.ink }}
                aria-pressed={markerFilter === m.id}
                onClick={() => setMarkerFilter(markerFilter === m.id ? 'all' : m.id)}
              >
                {t(m.short)}
              </button>
            ))}

            {(['all', 'cartoon', 'movie', 'kdrama', 'anime', 'song'] as const).map((src) => (
              <button
                key={src}
                type="button"
                className="ws-mode-pill"
                aria-pressed={sourceFilter === src}
                onClick={() => setSourceFilter(src)}
              >
                {src === 'all' ? t(['Все источники', 'Барлығы']) : t(SOURCE_LABELS[src])}
              </button>
            ))}
          </div>

          <div className="ws-bank-grid">
            {filtered.map((w) => {
              const meta = MARKER_BY_ID[w.marker] ?? MARKERS[0];
              return (
                <article key={w.id} className="ws-bank-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                    <span className="ws-bank-word-pill" style={{ background: meta.swatch, color: meta.ink }} lang="en">
                      {w.lemma || w.en}
                    </span>
                    <div style={{ display: 'flex', gap: 4 }}>
                      <button
                        type="button"
                        className="ws-audio-btn"
                        style={{ width: 32, height: 32 }}
                        aria-label={t(['Прослушать', 'Тыңдау'])}
                        onClick={() => speakText(w.lemma || w.en, { rate: 0.88 })}
                      >
                        <Volume2 size={14} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        className="ws-audio-btn"
                        style={{ width: 32, height: 32 }}
                        aria-label={t(['Удалить', 'Өшіру'])}
                        onClick={() => onRemove(w.id)}
                      >
                        <Trash2 size={14} aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <div style={{ display: 'grid', gap: 4, fontSize: 13.5 }}>
                    <div><b>🇰🇿</b> {w.kk}</div>
                    <div><b>🇷🇺</b> {w.ru}</div>
                  </div>

                  <p style={{ margin: 0, fontSize: 12.5, lineHeight: 1.45, color: 'var(--cm-muted, #625b50)' }} lang="en">
                    “{w.example}”
                  </p>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6, marginTop: 'auto', paddingTop: 4 }}>
                    <span className="ws-pos-badge">{t(SOURCE_LABELS[w.sourceKind])} · {w.sourceTitle}</span>
                    <div style={{ display: 'flex', gap: 4 }}>
                      {MARKERS.map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          aria-label={t(m.label)}
                          onClick={() => onUpdateMarker(w.id, m.id)}
                          style={{
                            width: 14,
                            height: 14,
                            borderRadius: '50%',
                            border: w.marker === m.id ? '2px solid #1f1d1a' : '1px solid rgba(0,0,0,0.2)',
                            background: m.swatch,
                            cursor: 'pointer',
                            padding: 0,
                          }}
                        />
                      ))}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}
