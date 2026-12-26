import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Bookmark, Check, Copy, Lock, Search, Sparkles, Star, Volume2, X } from 'lucide-react';
import {
  EXAM_TRAPS, PARAPHRASE_UPGRADES, SPEAKING_BOOSTERS, WRITING_BLUEPRINTS,
  type ParaphraseUpgrade, type SpeakingBooster,
} from '../data/bandVault';
import { useIeltsLang } from '../i18n';
import { speakText, type SpeakHandle } from '../speech';
import type { Bi } from '../types';
import { FreeChip, LockChip, TopBar, useToast } from '../ui';
import type { TrainerProps } from './shared';

type VaultTab = 'upgrade' | 'blueprints' | 'speaking' | 'traps';

const UPGRADE_CATS: Array<{ id: 'all' | 'saved' | ParaphraseUpgrade['category']; label: Bi }> = [
  { id: 'all', label: ['Все', 'Барлығы'] },
  { id: 'saved', label: ['Избранное ★', 'Таңдаулы ★'] },
  { id: 'opinion', label: ['Мнение', 'Пікір'] },
  { id: 'cause', label: ['Причина / Следствие', 'Себеп / Салдар'] },
  { id: 'trends', label: ['Тренды (Task 1)', 'Трендтер (Task 1)'] },
  { id: 'contrast', label: ['Контраст', 'Қарама-қайшылық'] },
  { id: 'problems', label: ['Проблемы и решения', 'Мәселе / Шешім'] },
  { id: 'academic', label: ['Академ. стиль', 'Академ. стиль'] },
];

const BOOSTER_GROUPS: Array<{ id: 'all' | 'saved' | SpeakingBooster['group']; label: Bi }> = [
  { id: 'all', label: ['Все фразы', 'Барлық тіркес'] },
  { id: 'saved', label: ['Избранное ★', 'Таңдаулы ★'] },
  { id: 'buying-time', label: ['Паузы и переходы', 'Ойлану кідірісі'] },
  { id: 'opinions', label: ['Выражение мнения', 'Пікір айту'] },
  { id: 'idioms', label: ['Идиомы Band 8+', 'Идиомалар Band 8+'] },
  { id: 'part3-depth', label: ['Глубина Part 3', 'Part 3 тереңдігі'] },
];

const TRAP_SKILLS: Array<{ id: 'all' | 'listening' | 'reading' | 'writing' | 'speaking'; label: string }> = [
  { id: 'all', label: 'All skills' },
  { id: 'listening', label: 'Listening' },
  { id: 'reading', label: 'Reading' },
  { id: 'writing', label: 'Writing' },
  { id: 'speaking', label: 'Speaking' },
];

/** Band 8-9 Vault: Academic Paraphrase Upgrader, Writing Blueprints, Speaking Boosters & Exam Traps. */
export function BandVault({ access, progress, update, onBack, onLocked }: TrainerProps) {
  const { t, lang } = useIeltsLang();
  const [tab, setTab] = useState<VaultTab>('upgrade');
  const [search, setSearch] = useState('');
  const [upCat, setUpCat] = useState<'all' | 'saved' | ParaphraseUpgrade['category']>('all');
  const [bpTask, setBpTask] = useState<'all' | 1 | 2>('all');
  const [spGroup, setSpGroup] = useState<'all' | 'saved' | SpeakingBooster['group']>('all');
  const [trapSkill, setTrapSkill] = useState<'all' | 'listening' | 'reading' | 'writing' | 'speaking'>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [toast, showToast] = useToast();
  const ttsRef = useRef<SpeakHandle | null>(null);

  const savedIds = useMemo(() => new Set(progress.vaultSaved ?? []), [progress.vaultSaved]);

  useEffect(() => () => ttsRef.current?.cancel(), []);

  const say = (text: string, lockedItem: boolean) => {
    if (lockedItem && !access) {
      onLocked('Band 8–9 Vault');
      return;
    }
    ttsRef.current?.cancel();
    ttsRef.current = speakText(text, { rate: 0.92 });
  };

  const copyText = async (id: string, text: string, lockedItem: boolean) => {
    if (lockedItem && !access) {
      onLocked('Band 8–9 Vault');
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
    } catch {
      showToast(t(['Скопируй вручную из карточки', 'Карточкадан қолмен көшіріп ал']));
    }
  };

  const toggleSave = (id: string, lockedItem: boolean) => {
    if (lockedItem && !access) {
      onLocked('Band 8–9 Vault');
      return;
    }
    update((current) => {
      const list = current.vaultSaved ?? [];
      const exists = list.includes(id);
      return {
        ...current,
        vaultSaved: exists ? list.filter((x) => x !== id) : [...list, id].slice(-200),
      };
    }, false);
  };

  const filteredUpgrades = useMemo(() => {
    const q = search.trim().toLowerCase();
    return PARAPHRASE_UPGRADES.filter((item) => {
      if (upCat === 'saved' && !savedIds.has(item.id)) return false;
      if (upCat !== 'all' && upCat !== 'saved' && item.category !== upCat) return false;
      if (!q) return true;
      return `${item.band5} ${item.band7} ${item.band9} ${item.example} ${item.ru} ${item.kk}`.toLowerCase().includes(q);
    });
  }, [upCat, search, savedIds]);

  const filteredBlueprints = useMemo(
    () => (bpTask === 'all' ? WRITING_BLUEPRINTS : WRITING_BLUEPRINTS.filter((b) => b.task === bpTask)),
    [bpTask],
  );

  const filteredBoosters = useMemo(() => {
    const q = search.trim().toLowerCase();
    return SPEAKING_BOOSTERS.filter((item) => {
      if (spGroup === 'saved' && !savedIds.has(item.id)) return false;
      if (spGroup !== 'all' && spGroup !== 'saved' && item.group !== spGroup) return false;
      if (!q) return true;
      return `${item.phrase} ${item.example} ${item.ru} ${item.kk}`.toLowerCase().includes(q);
    });
  }, [spGroup, search, savedIds]);

  const filteredTraps = useMemo(
    () => (trapSkill === 'all' ? EXAM_TRAPS : EXAM_TRAPS.filter((tr) => tr.skill === trapSkill)),
    [trapSkill],
  );

  return (
    <div className="il-view">
      <TopBar onBack={onBack} label="IELTS">
        <span className="il-chip il-chip--paper">
          <Bookmark size={13} aria-hidden="true" /> {savedIds.size} {t(['в избранном', 'таңдаулыда'])}
        </span>
      </TopBar>

      <div className="il-stack">
        <p className="b-kicker"><Sparkles size={13} aria-hidden="true" style={{ verticalAlign: -2, marginRight: 6 }} />Band 8–9 Vault</p>
        <h1 className="il-h2">{t(['Сейф Band 8–9: лексика, шаблоны и ловушки', 'Band 8–9 сейфі: лексика, құрылым және тұзақтар'])}</h1>
        <p className="il-lead">
          {t([
            'Готовые академические перефразы (Band 5 → Band 9), пошаговые планы Writing Task 1 & 2, разговорные фразы Speaking и разбор 14 самых коварных ловушек экзамена.',
            'Дайын академиялық перефраздар (Band 5 → Band 9), Writing Task 1 & 2 қадамдық жоспарлары, Speaking тіркестері және емтиханның ең жиі кездесетін 14 тұзағы.',
          ])}
        </p>
      </div>

      {/* Main Vault Tabs */}
      <div className="il-seg" role="tablist" aria-label={t(['Разделы сейфа', 'Сейф бөлімдері'])}>
        <button type="button" role="tab" aria-pressed={tab === 'upgrade'} onClick={() => setTab('upgrade')}>
          {t([`Апгрейд Band 5 → 9 (${PARAPHRASE_UPGRADES.length})`, `Band 5 → 9 жақсарту (${PARAPHRASE_UPGRADES.length})`])}
        </button>
        <button type="button" role="tab" aria-pressed={tab === 'blueprints'} onClick={() => setTab('blueprints')}>
          {t([`План Writing (${WRITING_BLUEPRINTS.length})`, `Writing жоспары (${WRITING_BLUEPRINTS.length})`])}
        </button>
        <button type="button" role="tab" aria-pressed={tab === 'speaking'} onClick={() => setTab('speaking')}>
          {t([`Фразы Speaking (${SPEAKING_BOOSTERS.length})`, `Speaking тіркестері (${SPEAKING_BOOSTERS.length})`])}
        </button>
        <button type="button" role="tab" aria-pressed={tab === 'traps'} onClick={() => setTab('traps')}>
          {t([`Топ-14 ловушек (${EXAM_TRAPS.length})`, `Топ-14 тұзақ (${EXAM_TRAPS.length})`])}
        </button>
      </div>

      {/* Tab 1: Band 5 -> Band 9 Upgrader */}
      {tab === 'upgrade' && (
        <div className="il-stack--lg">
          <div className="il-between">
            <div className="il-vault-search">
              <Search size={16} aria-hidden="true" />
              <input
                type="search"
                className="il-input il-input--sm"
                placeholder={t(['Поиск по фразам или переводу…', 'Тіркес не аударма бойынша іздеу…'])}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="il-seg" style={{ flexWrap: 'wrap' }}>
            {UPGRADE_CATS.map((c) => (
              <button key={c.id} type="button" aria-pressed={upCat === c.id} onClick={() => setUpCat(c.id)}>
                {t(c.label)}
              </button>
            ))}
          </div>

          <div className="il-vault-grid">
            {filteredUpgrades.map((item) => {
              const lockedItem = !item.free && !access;
              const isSaved = savedIds.has(item.id);
              return (
                <article key={item.id} className="il-upg" data-locked={lockedItem ? 'true' : undefined}>
                  <div className="il-between">
                    <div className="il-row" style={{ gap: 6 }}>
                      {item.free ? <FreeChip t={t} /> : !access && <LockChip t={t} />}
                      <span className="il-chip">{item.category}</span>
                    </div>
                    <div className="il-row" style={{ gap: 6 }}>
                      <button
                        type="button"
                        className="il-icon-btn"
                        aria-label={t(['Произнести пример', 'Мысалды тыңдау'])}
                        onClick={() => say(item.example, lockedItem)}
                      >
                        <Volume2 size={15} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        className="il-icon-btn"
                        aria-label={t(['Скопировать Band 9 фразу', 'Band 9 тіркесін көшіру'])}
                        onClick={() => copyText(item.id, item.band9, lockedItem)}
                      >
                        {copiedId === item.id ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
                      </button>
                      <button
                        type="button"
                        className="il-icon-btn"
                        data-saved={isSaved ? 'true' : undefined}
                        aria-label={t(['Сохранить в избранное', 'Таңдаулыға сақтау'])}
                        onClick={() => toggleSave(item.id, lockedItem)}
                      >
                        <Star size={15} aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <div className="il-upg-ladder" lang="en">
                    <div className="il-upg-step" data-level="5">
                      <span>Band 5</span>
                      <s>{item.band5}</s>
                    </div>
                    <div className="il-upg-step" data-level="7">
                      <span>Band 7</span>
                      {lockedItem ? <span className="il-blur-text">Unlock Pro to reveal Band 7.5 phrasing…</span> : <span>{item.band7}</span>}
                    </div>
                    <div className="il-upg-step" data-level="9">
                      <span>Band 9</span>
                      {lockedItem ? (
                        <button type="button" className="il-link" onClick={() => onLocked('Band 8–9 Vault: Band 9 фразы')}>
                          <Lock size={13} aria-hidden="true" style={{ verticalAlign: -2, marginRight: 4 }} />
                          {t(['Открыть уровень Band 9', 'Band 9 деңгейін ашу'])}
                        </button>
                      ) : (
                        <strong>{item.band9}</strong>
                      )}
                    </div>
                  </div>

                  {!lockedItem && (
                    <>
                      <p className="il-upg-ex" lang="en">{item.example}</p>
                      <p className="il-muted">{lang === 'ru' ? item.ru : item.kk}</p>
                    </>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* Tab 2: Writing Blueprints */}
      {tab === 'blueprints' && (
        <div className="il-stack--lg">
          <div className="il-seg">
            <button type="button" aria-pressed={bpTask === 'all'} onClick={() => setBpTask('all')}>
              {t(['Все схемы', 'Барлық сызба'])}
            </button>
            <button type="button" aria-pressed={bpTask === 1} onClick={() => setBpTask(1)}>Task 1 (Academic)</button>
            <button type="button" aria-pressed={bpTask === 2} onClick={() => setBpTask(2)}>Task 2 (Essay)</button>
          </div>

          <div className="il-stack">
            {filteredBlueprints.map((bp) => {
              const lockedItem = !bp.free && !access;
              return (
                <details key={bp.id} className="il-details" open={!!bp.free}>
                  <summary>
                    <span className="il-row">
                      <span className="il-chip il-chip--paper">Task {bp.task}</span>
                      {bp.free ? <FreeChip t={t} /> : !access && <LockChip t={t} />}
                      <span>{t(bp.title)}</span>
                    </span>
                  </summary>
                  <div className="il-stack--lg" style={{ paddingTop: 4 }}>
                    <p className="il-muted">{t(bp.when)}</p>
                    {lockedItem ? (
                      <div className="il-paper il-between" data-tone="pink">
                        <span>{t(['Пошаговый скелет 4 абзацев, клише-заготовки и образец Band 8.5 доступны в полном курсе.', '4 абзацтың қадамдық қаңқасы мен Band 8.5 үлгісі толық курста ашылады.'])}</span>
                        <button type="button" className="b-btn b-btn--sm" onClick={() => onLocked(`Writing Blueprint: ${t(bp.title)}`)}>
                          {t(['Открыть схему', 'Сызбаны ашу'])}
                        </button>
                      </div>
                    ) : (
                      <>
                        <div className="il-bp-steps">
                          {bp.steps.map((s, idx) => (
                            <div key={idx} className="il-bp-step">
                              <div className="il-between">
                                <strong>{idx + 1}. {s.label}</strong>
                                <button
                                  type="button"
                                  className="il-link"
                                  onClick={() => copyText(`${bp.id}-${idx}`, s.starter, false)}
                                >
                                  {copiedId === `${bp.id}-${idx}` ? t(['Скопировано ✓', 'Көшірілді ✓']) : t(['Копировать старт', 'Басын көшіру'])}
                                </button>
                              </div>
                              <p className="il-muted">{t(s.tip)}</p>
                              <code className="il-bp-code" lang="en">{s.starter}</code>
                            </div>
                          ))}
                        </div>
                        <div className="il-example" lang="en">
                          <strong>{t(['Образцовый абзац Band 8.5: ', 'Band 8.5 үлгі абзацы: '])}</strong>
                          {bp.sample}
                        </div>
                      </>
                    )}
                  </div>
                </details>
              );
            })}
          </div>
        </div>
      )}

      {/* Tab 3: Speaking Boosters */}
      {tab === 'speaking' && (
        <div className="il-stack--lg">
          <div className="il-vault-search">
            <Search size={16} aria-hidden="true" />
            <input
              type="search"
              className="il-input il-input--sm"
              placeholder={t(['Найти выражение для Speaking…', 'Speaking тіркесін іздеу…'])}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="il-seg" style={{ flexWrap: 'wrap' }}>
            {BOOSTER_GROUPS.map((g) => (
              <button key={g.id} type="button" aria-pressed={spGroup === g.id} onClick={() => setSpGroup(g.id)}>
                {t(g.label)}
              </button>
            ))}
          </div>

          <div className="il-vault-grid">
            {filteredBoosters.map((b) => {
              const lockedItem = !b.free && !access;
              const isSaved = savedIds.has(b.id);
              return (
                <article key={b.id} className="il-upg">
                  <div className="il-between">
                    <div className="il-row" style={{ gap: 6 }}>
                      {b.free ? <FreeChip t={t} /> : !access && <LockChip t={t} />}
                      <span className="il-chip il-chip--tone" data-tone="yellow">Band {b.band}</span>
                    </div>
                    <div className="il-row" style={{ gap: 6 }}>
                      <button type="button" className="il-icon-btn" onClick={() => say(`${b.phrase}. ${b.example}`, lockedItem)} aria-label="Play audio">
                        <Volume2 size={15} aria-hidden="true" />
                      </button>
                      <button type="button" className="il-icon-btn" onClick={() => copyText(b.id, b.phrase, lockedItem)} aria-label="Copy phrase">
                        {copiedId === b.id ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
                      </button>
                      <button
                        type="button"
                        className="il-icon-btn"
                        data-saved={isSaved ? 'true' : undefined}
                        onClick={() => toggleSave(b.id, lockedItem)}
                        aria-label="Save"
                      >
                        <Star size={15} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                  <strong className="il-h3" lang="en" style={{ color: 'var(--b-yellow-fg)' }}>{b.phrase}</strong>
                  {lockedItem ? (
                    <button type="button" className="il-link" style={{ justifySelf: 'start' }} onClick={() => onLocked('Band 8–9 Vault: Speaking Boosters')}>
                      {t(['Открыть перевод и пример →', 'Аудармасы мен мысалын ашу →'])}
                    </button>
                  ) : (
                    <>
                      <p className="il-muted">{lang === 'ru' ? b.ru : b.kk}</p>
                      <p className="il-upg-ex" lang="en">{b.example}</p>
                    </>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* Tab 4: Exam Traps */}
      {tab === 'traps' && (
        <div className="il-stack--lg">
          <div className="il-seg" style={{ flexWrap: 'wrap' }}>
            {TRAP_SKILLS.map((s) => (
              <button key={s.id} type="button" aria-pressed={trapSkill === s.id} onClick={() => setTrapSkill(s.id)}>
                {s.label}
              </button>
            ))}
          </div>

          <div className="il-vault-grid">
            {filteredTraps.map((tr) => {
              const lockedItem = !tr.free && !access;
              return (
                <article key={tr.id} className="il-trap">
                  <div className="il-row">
                    <span className="il-chip il-chip--paper">{tr.skill.toUpperCase()}</span>
                    {tr.free ? <FreeChip t={t} /> : !access && <LockChip t={t} />}
                  </div>
                  <h3 className="il-h3">{t(tr.title)}</h3>
                  <div className="il-trap-row" data-kind="wrong">
                    <X size={16} aria-hidden="true" />
                    <span>{tr.wrong}</span>
                  </div>
                  {lockedItem ? (
                    <button type="button" className="il-link" style={{ justifySelf: 'start' }} onClick={() => onLocked(`Ловушка ${tr.skill}: ${t(tr.title)}`)}>
                      <Lock size={13} aria-hidden="true" style={{ verticalAlign: -2, marginRight: 4 }} />
                      {t(['Открыть правильную стратегию и разбор', 'Дұрыс стратегия мен талдауды ашу'])}
                    </button>
                  ) : (
                    <>
                      <div className="il-trap-row" data-kind="right">
                        <Check size={16} aria-hidden="true" />
                        <span>{tr.right}</span>
                      </div>
                      <p className="il-muted">{t(tr.why)}</p>
                    </>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      )}

      {toast}
    </div>
  );
}
