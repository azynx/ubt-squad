import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { Crown, EyeOff, Moon, Shield, Sparkles, Sun, Swords, Trophy, Zap } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useShellLanguage } from '../../components/shell/navigation';
import { ProGate, usePro } from '../unt/gate';
import { LegendCardView } from './LegendCardView';
import {
  GALACTIC_PITY_LIMIT,
  LEGENDS_CATALOG,
  MYTHIC_PITY_LIMIT,
  computeAvailablePacks,
  createClashMatch,
  loadLegendStore,
  resolveClashAction,
  rollBoosterPack,
  saveLegendStore,
  type ClashState,
  type LegendCard,
  type LegendCategory,
  type LegendCollectionStore,
  type LegendRarity,
} from './legendsData';
import '../../design/liquidGlass.css';
import './legends.css';

function playPackRipSfx(rarity: LegendRarity): void {
  if (typeof window === 'undefined') return;
  const Ctx = window.AudioContext || (window as any).webkitAudioContext;
  if (!Ctx) return;
  try {
    const ctx = new Ctx();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(rarity === 'galactic' ? 980 : 620, now + 0.16);
    g.gain.setValueAtTime(0.18, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.23);

    const notes = rarity === 'galactic' ? [523.25, 659.25, 783.99, 1046.5] : rarity === 'mythic' ? [440, 554.37, 659.25] : [392, 493.88];
    notes.forEach((f, idx) => {
      const ch = ctx.createOscillator();
      const cg = ctx.createGain();
      const t0 = now + 0.18 + idx * 0.08;
      ch.type = 'triangle';
      ch.frequency.setValueAtTime(f, t0);
      cg.gain.setValueAtTime(0.001, t0);
      cg.gain.linearRampToValueAtTime(0.16, t0 + 0.02);
      cg.gain.exponentialRampToValueAtTime(0.001, t0 + 0.45);
      ch.connect(cg);
      cg.connect(ctx.destination);
      ch.start(t0);
      ch.stop(t0 + 0.46);
    });

    globalThis.setTimeout(() => void ctx.close().catch(() => {}), 1000);
  } catch {}
}

export const LegendsGachaMain: React.FC = () => {
  const { currentUser, updateMyProfile, addXpNotification } = useApp();
  const [language] = useShellLanguage();
  const { pro } = usePro();
  const tr = useCallback((kk: string, ru: string) => (language === 'kk' ? kk : ru), [language]);

  const [themeMode, setThemeMode] = useState<'dark' | 'light'>(() => {
    try {
      return localStorage.getItem('ubt_omni_theme') === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem('ubt_omni_theme', themeMode);
    } catch {}
  }, [themeMode]);

  const [tab, setTab] = useState<'packs' | 'collection' | 'clash'>('packs');
  const [store, setStore] = useState<LegendCollectionStore>(() => loadLegendStore(currentUser?.id));
  const [filterCat, setFilterCat] = useState<'all' | LegendCategory>('all');
  const [inspectCard, setInspectCard] = useState<LegendCard | null>(null);
  const [gateReason, setGateReason] = useState<string | null>(null);
  const [reduceFlash, setReduceFlash] = useState(false);

  const [slicePct, setSlicePct] = useState(0);
  const [pulledCards, setPulledCards] = useState<LegendCard[] | null>(null);
  const [revealFlash, setRevealFlash] = useState<LegendRarity | null>(null);
  const [shakeOffset, setShakeOffset] = useState({ x: 0, y: 0, rot: 0 });
  const draggingRef = useRef(false);
  const shakeRafRef = useRef<number | null>(null);

  useEffect(() => {
    setStore(loadLegendStore(currentUser?.id));
  }, [currentUser?.id]);

  const commitStore = useCallback(
    (next: LegendCollectionStore) => {
      setStore(next);
      saveLegendStore(currentUser?.id, next);
      if (currentUser?.id) {
        void updateMyProfile({ legendShowcase: next.showcaseIds } as any).catch(() => {});
      }
    },
    [currentUser?.id, updateMyProfile],
  );

  const triggerTrauma = useCallback(
    (amount: number) => {
      if (reduceFlash) return;
      if (shakeRafRef.current) window.cancelAnimationFrame(shakeRafRef.current);
      let trauma = Math.min(1, amount);
      let t = 0;
      const tick = () => {
        trauma = Math.max(0, trauma - 0.045);
        t += 0.35;
        if (trauma <= 0) {
          setShakeOffset({ x: 0, y: 0, rot: 0 });
          shakeRafRef.current = null;
          return;
        }
        const s = trauma * trauma;
        setShakeOffset({
          x: 11 * s * Math.sin(t * 1.7),
          y: 8 * s * Math.sin(t * 2.3),
          rot: 1.6 * s * Math.sin(t * 1.1),
        });
        shakeRafRef.current = window.requestAnimationFrame(tick);
      };
      shakeRafRef.current = window.requestAnimationFrame(tick);
    },
    [reduceFlash],
  );

  useEffect(() => {
    return () => {
      if (shakeRafRef.current) window.cancelAnimationFrame(shakeRafRef.current);
    };
  }, []);

  const todayStr = new Date().toISOString().slice(0, 10);
  const availablePacks = useMemo(
    () =>
      computeAvailablePacks({
        store,
        todayStr,
        streak: currentUser?.streak || 0,
        totalQuestions: currentUser?.totalQuestions || 0,
        pro,
      }),
    [store, todayStr, currentUser?.streak, currentUser?.totalQuestions, pro],
  );

  const activePack = availablePacks[0] || null;

  const openCurrentPack = useCallback(() => {
    if (!activePack) {
      setGateReason(
        tr(
          'Бүгінгі барлық пактар ашылды! Pro тарифінде күн сайын +2 VIP Мифтік пак (3% Galactic!) беріледі, немесе тест пен стрик арқылы жаңа пак ал!',
          'Все доступные паки открыты! С Pro каждый день падает VIP Мифик пак (3% Galactic!), а ещё новые паки дают за каждые 20 вопросов и стрик.',
        ),
      );
      return;
    }
    const result = rollBoosterPack(activePack.tier, store);
    const nextWithClaim: LegendCollectionStore = {
      ...result.nextStore,
      claimedMilestones: Array.from(new Set([...result.nextStore.claimedMilestones, activePack.id])),
    };
    commitStore(nextWithClaim);
    setPulledCards(result.pulled);
    setSlicePct(0);

    playPackRipSfx(result.topRarity);
    if (!reduceFlash) {
      setRevealFlash(result.topRarity);
      globalThis.setTimeout(() => setRevealFlash(null), 500);
    }

    if (result.topRarity === 'galactic') {
      triggerTrauma(0.95);
      confetti({ particleCount: 110, spread: 80, origin: { y: 0.55 } });
      addXpNotification(30, tr('✨ GALACTIC ЛЕГЕНДА АШЫЛДЫ!', '✨ ВЫПАЛА GALACTIC ЛЕГЕНДА!'));
    } else if (result.topRarity === 'mythic') {
      triggerTrauma(0.65);
      confetti({ particleCount: 55, spread: 60, origin: { y: 0.6 } });
    } else {
      triggerTrauma(0.32);
    }
  }, [activePack, addXpNotification, commitStore, reduceFlash, store, tr, triggerTrauma]);

  const handleToggleShowcase = (cardId: string) => {
    const exists = store.showcaseIds.includes(cardId);
    let nextIds: string[];
    if (exists) {
      nextIds = store.showcaseIds.filter((x) => x !== cardId);
    } else if (store.showcaseIds.length < 3) {
      nextIds = [...store.showcaseIds, cardId];
    } else {
      nextIds = [...store.showcaseIds.slice(1), cardId];
    }
    commitStore({ ...store, showcaseIds: nextIds });
  };

  const handleUpgradeStar = (cardId: string) => {
    const entry = store.owned[cardId];
    if (!entry || entry.stars >= 5) return;
    const cost = entry.stars + 1;
    if (entry.copies < cost) return;
    commitStore({
      ...store,
      owned: {
        ...store.owned,
        [cardId]: { ...entry, copies: entry.copies - cost + 1, stars: entry.stars + 1 },
      },
    });
    addXpNotification(15, tr('★ Легенда деңгейі көтерілді!', '★ Уровень звёзд Легенды повышен!'));
  };

  const playerSquad = useMemo(() => {
    const ownedCards = Object.keys(store.owned)
      .map((id) => LEGENDS_CATALOG.find((c) => c.id === id))
      .filter((c): c is LegendCard => Boolean(c))
      .sort((a, b) => b.ovr - a.ovr);
    if (ownedCards.length >= 3) return ownedCards.slice(0, 3);
    const fallback = LEGENDS_CATALOG.filter((c) => !ownedCards.some((o) => o.id === c.id)).slice(0, 3 - ownedCards.length);
    return [...ownedCards, ...fallback];
  }, [store.owned]);

  const [clash, setClash] = useState<ClashState | null>(null);
  const [selectedUnitIdx, setSelectedUnitIdx] = useState(0);
  const [quizBonusCard, setQuizBonusCard] = useState<LegendCard | null>(null);
  const [quizCharged, setQuizCharged] = useState(false);

  const startClash = () => {
    setClash(createClashMatch(playerSquad));
    setSelectedUnitIdx(0);
    setQuizCharged(false);
    setQuizBonusCard(null);
  };

  const handleClashMove = (action: 'attack' | 'shield' | 'ultimate' | 'endTurn') => {
    if (!clash) return;
    const next = resolveClashAction(clash, action, selectedUnitIdx, action === 'ultimate' && quizCharged);
    if (action === 'ultimate') setQuizCharged(false);
    setClash(next);
    if (next.winner === 'player' && clash.winner !== 'player') {
      confetti({ particleCount: 70, spread: 65 });
      addXpNotification(25, tr('🏆 3v3 Легендалар шайқасында жеңіс!', '🏆 Победа в 3v3 Битве Легенд!'));
    }
  };

  const ownedCount = Object.keys(store.owned).length;
  const visibleCatalog =
    filterCat === 'all' ? LEGENDS_CATALOG : LEGENDS_CATALOG.filter((c) => c.category === filterCat);

  return (
    <div
      className="lgx-stage lg-root"
      data-theme={themeMode}
      style={{
        transform: `translate(${shakeOffset.x.toFixed(1)}px, ${shakeOffset.y.toFixed(1)}px) rotate(${shakeOffset.rot.toFixed(2)}deg)`,
      }}
    >
      {/* Editorial Asymmetric Hero Top Bar */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="b-kicker flex items-center gap-1.5 text-amber-400">
            <Sparkles size={13} /> TITANIUM VAULT × LEGENDS ARENA
          </div>
          <h1 className="b-display text-xl sm:text-3xl m-0 mt-1">
            {tr('Аңыздар', 'Паки')} <span className="b-hl">{tr('Коллекциясы', 'Легенд ✦')}</span>
          </h1>
          <p className="text-xs sm:text-sm opacity-75 m-0 mt-1">
            {tr(
              `Жиналған аңыздар: ${ownedCount}/${LEGENDS_CATALOG.length} · Ашылған пактар: ${store.totalOpened}`,
              `Собрано легенд: ${ownedCount}/${LEGENDS_CATALOG.length} · Открыто паков: ${store.totalOpened}`,
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            data-active={reduceFlash ? 'true' : undefined}
            onClick={() => setReduceFlash((v) => !v)}
            className="lgx-pill lgx-pill--ghost lgx-pill--sm"
          >
            <EyeOff size={13} />
            <span>{reduceFlash ? tr('Азайтылды', 'Вспышки ВЫКЛ') : tr('Мягкий режим', 'Мягкий режим')}</span>
          </button>

          {([
            ['packs', tr(`⚡ Пактар (${availablePacks.length})`, `⚡ Паки (${availablePacks.length})`)],
            ['collection', tr(`🃏 Коллекция (${ownedCount})`, `🃏 Коллекция (${ownedCount})`)],
            ['clash', tr('⚔️ 3v3 Арена', '⚔️ 3v3 Арена')],
          ] as ['packs' | 'collection' | 'clash', string][]).map(([id, label]) => (
            <button
              key={id}
              type="button"
              data-active={tab === id ? 'true' : undefined}
              onClick={() => setTab(id)}
              className="lgx-pill lgx-pill--ghost lgx-pill--sm"
            >
              {label}
            </button>
          ))}

          <button
            type="button"
            onClick={() => setThemeMode((m) => (m === 'dark' ? 'light' : 'dark'))}
            className="lgx-switch"
            aria-label="Toggle vault light/dark theme"
          >
            <span className="lgx-switch-knob">{themeMode === 'dark' ? <Moon size={13} /> : <Sun size={13} />}</span>
            <span>{themeMode === 'dark' ? 'Obsidian' : 'Alabaster'}</span>
          </button>
        </div>
      </div>

      {/* TAB 1: BOOSTER PACK OPENER */}
      {tab === 'packs' && (
        <>
          <div className="lgx-surface relative z-10 flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs">
            <div className="flex flex-wrap items-center gap-4">
              <span className="font-extrabold text-amber-400">
                ⚡ {tr(`Mythic кепілдігі: ${store.pityToMythic}/${MYTHIC_PITY_LIMIT}`, `Гарант Mythic: ${store.pityToMythic}/${MYTHIC_PITY_LIMIT}`)}
              </span>
              <span className="font-extrabold text-sky-400">
                ✦ {tr(`Galactic (0.5%): ${store.pityToGalactic}/${GALACTIC_PITY_LIMIT}`, `Гарант Galactic: ${store.pityToGalactic}/${GALACTIC_PITY_LIMIT}`)}
              </span>
            </div>
            {!pro && (
              <button
                type="button"
                onClick={() =>
                  setGateReason(
                    tr(
                      'Pro тарифімен күн сайын қосымша VIP Мифтік бустер-пак (3% Galactic мүмкіндігі) беріледі!',
                      'С подпиской Pro каждый день падает дополнительный VIP Мифик-пак с шансом Galactic 3%!',
                    ),
                  )
                }
                className="lgx-pill lgx-pill--sm"
              >
                <Crown size={13} /> {tr('VIP Мифтік пак алу', 'VIP Мифик паки с Pro')}
              </button>
            )}
          </div>

          <div className="lg-stage-wrap relative z-10">
            {revealFlash && <div className="lg-flash-overlay" />}

            {pulledCards ? (
              <div className="w-full flex flex-col items-center gap-6">
                <div className="b-kicker text-amber-400">
                  ✦ {tr('Бустер-пактан шыққан 5 аңыз (лор оқу үшін бас):', 'Твой улов из пака (нажми карту для фактов ЕНТ):')}
                </div>
                <div className="lg-reveal-fan">
                  {pulledCards.map((c, idx) => {
                    const owned = store.owned[c.id];
                    return (
                      <LegendCardView
                        key={`${c.id}-${idx}`}
                        card={c}
                        lang={language}
                        stars={owned?.stars || 1}
                        copies={owned?.copies || 1}
                        onClick={() => setInspectCard(c)}
                      />
                    );
                  })}
                </div>
                <button type="button" onClick={() => setPulledCards(null)} className="lgx-pill">
                  {activePack
                    ? tr(`Келесі пакты ашу (${availablePacks.length})`, `Открыть следующий пак (${availablePacks.length})`)
                    : tr('Коллекцияға өту', 'Закрыть и посмотреть коллекцию')}
                </button>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-5">
                <div className={`lg-pack lg-pack--${activePack?.tier || 'starter'}`}>
                  <div className="text-[11px] font-black tracking-[0.18em] text-amber-300 uppercase">
                    {activePack?.tier === 'vip_mythic' ? 'VIP MYTHIC PACK' : 'TITANIUM BOOSTER'}
                  </div>

                  <div
                    className="lg-pack-slice-zone"
                    onPointerDown={() => {
                      draggingRef.current = true;
                    }}
                    onPointerMove={(e) => {
                      if (!draggingRef.current) return;
                      const rect = e.currentTarget.getBoundingClientRect();
                      const pct = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
                      setSlicePct(pct);
                      if (pct >= 84) {
                        draggingRef.current = false;
                        openCurrentPack();
                      }
                    }}
                    onPointerUp={() => {
                      draggingRef.current = false;
                      if (slicePct < 84) setSlicePct(0);
                    }}
                    onPointerLeave={() => {
                      draggingRef.current = false;
                    }}
                  >
                    <div className="lg-pack-slice-fill" style={{ width: `${slicePct}%` }} />
                    <span className="relative z-10 text-[11px] font-black text-amber-200 tracking-wide">
                      ✂️ {tr('СЫРҒЫТЫП КЕС →', 'ПРОВЕДИ ЧТОБЫ ВСКРЫТЬ →')}
                    </span>
                  </div>

                  <div className="text-center">
                    <div className="text-4xl mb-1 text-amber-300">✦</div>
                    <div className="text-sm font-black">
                      {activePack ? (language === 'kk' ? activePack.labelKk : activePack.labelRu) : tr('Пактар ашылды', 'Нет активных паков')}
                    </div>
                    <div className="text-[11px] opacity-75 mt-1">
                      {tr('5 карта · Реалды кескін · Кепіл Epic+', '5 карточек · Реальный облик · Гарант Epic+')}
                    </div>
                  </div>
                </div>

                <button type="button" onClick={openCurrentPack} className="lgx-pill">
                  {activePack
                    ? tr(`⚡ БІР БАСЫП АШУ (${availablePacks.length} дайын)`, `⚡ ВСКРЫТЬ ПАК В 1 КЛИК (${availablePacks.length} доступно)`)
                    : tr('👑 Пак алу тәсілдерін көру', '👑 Как получить новые паки')}
                </button>
              </div>
            )}
          </div>
        </>
      )}

      {/* TAB 2: COLLECTION & SHOWCASE */}
      {tab === 'collection' && (
        <div className="relative z-10 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {([
                ['all', tr('Барлығы (22)', 'Все (22)')],
                ['khans', tr('Хандар мен Батырлар', 'Ханы и Воины')],
                ['scientists', tr('Қазақ Ғалымдары', 'Учёные Степи')],
                ['alash', tr('Алаш & Әдебиет', 'Алаш и Поэты')],
                ['world', tr('Әлем Даналары', 'Учёные Мира')],
              ] as ['all' | LegendCategory, string][]).map(([cat, label]) => (
                <button
                  key={cat}
                  type="button"
                  data-active={filterCat === cat ? 'true' : undefined}
                  onClick={() => setFilterCat(cat)}
                  className="lgx-pill lgx-pill--ghost lgx-pill--sm"
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="text-xs font-extrabold">
              ★ {tr(`Витринада: ${store.showcaseIds.length}/3`, `На витрине профиля: ${store.showcaseIds.length}/3`)}
            </div>
          </div>

          <div className="flex flex-wrap justify-center sm:justify-start gap-3.5">
            {visibleCatalog.map((card) => {
              const owned = store.owned[card.id];
              const isPinned = store.showcaseIds.includes(card.id);
              return (
                <LegendCardView
                  key={card.id}
                  card={card}
                  lang={language}
                  locked={!owned}
                  stars={owned?.stars || 1}
                  copies={owned?.copies || 0}
                  pinned={isPinned}
                  onClick={() => setInspectCard(card)}
                />
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: 3v3 TACTICAL CLASH */}
      {tab === 'clash' && (
        <div className="lg-stage-wrap relative z-10">
          {!clash ? (
            <div className="text-center max-w-lg flex flex-col items-center gap-4">
              <Swords size={40} className="text-amber-400" />
              <h2 className="b-display text-xl m-0">
                {tr('3v3 Аңыздар Дуэлі', '3v3 Битва Легенд')}
              </h2>
              <p className="text-sm opacity-80 m-0">
                {tr(
                  'Сенің ең мықты 3 легендаң шайқасқа шығады. ҰБТ сұрағына дұрыс жауап берсең — УЛЬТА x1.5 күшейеді!',
                  'Твои 3 сильнейшие карты выходят на арену. Верный ответ на факт легенды заряжает x1.5 УЛЬТУ! Победа даёт +25 XP.',
                )}
              </p>
              <div className="flex flex-wrap justify-center gap-3">
                {playerSquad.map((c) => (
                  <LegendCardView
                    key={c.id}
                    card={c}
                    lang={language}
                    size="sm"
                    stars={store.owned[c.id]?.stars || 1}
                    copies={store.owned[c.id]?.copies || 1}
                  />
                ))}
              </div>
              <button type="button" onClick={startClash} className="lgx-pill">
                ⚔️ {tr('Шайқасты бастау!', 'Начать 3v3 Битву!')}
              </button>
            </div>
          ) : (
            <div className="w-full max-w-3xl flex flex-col gap-4">
              <div className="lgx-surface flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-xs font-black">
                <span className="text-amber-400">⚡ Энергия: {clash.energy}/3 · Ход #{clash.turn}</span>
                {quizCharged && <span className="text-emerald-400">🌟 УЛЬТА x1.5 ЗАРЯЖЕНА!</span>}
                <button type="button" onClick={startClash} className="lgx-pill lgx-pill--ghost lgx-pill--sm">
                  {tr('Қайта бастау', 'Реванш')}
                </button>
              </div>

              <div>
                <div className="b-kicker mb-2 text-rose-400">{tr('Қарсылас отряды', 'Отряд соперника')}</div>
                <div className="grid grid-cols-3 gap-2.5">
                  {clash.enemy.map((u) => (
                    <div
                      key={u.card.id}
                      className={`lgx-surface p-2.5 ${u.hp <= 0 ? 'opacity-40' : ''}`}
                    >
                      <div className="text-xs font-black truncate">{u.card.name[language]}</div>
                      <div className="text-[11px] text-rose-400 font-bold">HP {u.hp}/{u.maxHp}</div>
                      <div className="h-2 rounded-full bg-black/30 mt-1 overflow-hidden">
                        <div className="h-full bg-rose-500 transition-all" style={{ width: `${Math.round((u.hp / u.maxHp) * 100)}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <div className="b-kicker mb-2 text-sky-400">
                  {tr('Сенің отрядың (шабуыл жасайтын картаны таңда)', 'Твой отряд (кликни кто бьёт)')}
                </div>
                <div className="grid grid-cols-3 gap-2.5">
                  {clash.player.map((u, idx) => (
                    <button
                      key={u.card.id}
                      type="button"
                      disabled={u.hp <= 0}
                      onClick={() => setSelectedUnitIdx(idx)}
                      className={`lgx-surface p-2.5 text-left cursor-pointer ${
                        u.hp <= 0 ? 'opacity-40' : idx === selectedUnitIdx ? 'ring-2 ring-amber-400' : ''
                      }`}
                    >
                      <div className="text-xs font-black truncate">{u.card.name[language]}</div>
                      <div className="text-[11px] text-emerald-400 font-bold">
                        HP {u.hp}/{u.maxHp} {u.shield > 0 ? `· 🛡️${u.shield}` : ''}
                      </div>
                      <div className="h-2 rounded-full bg-black/30 mt-1 overflow-hidden">
                        <div className="h-full bg-emerald-400 transition-all" style={{ width: `${Math.round((u.hp / u.maxHp) * 100)}%` }} />
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {clash.winner ? (
                <div className="lgx-surface p-4 text-center border-amber-400/60">
                  <div className="text-lg font-black text-amber-400 flex items-center justify-center gap-2">
                    <Trophy size={20} />
                    {clash.winner === 'player' ? tr('ЖЕҢІС! +25 XP!', 'ПОБЕДА ОТРЯДА! +25 XP!') : tr('Жеңіліс — қайта ойна!', 'Поражение — попробуй снова!')}
                  </div>
                </div>
              ) : (
                <div className="flex flex-wrap gap-2">
                  <button type="button" disabled={clash.energy < 1} onClick={() => handleClashMove('attack')} className="lgx-pill lgx-pill--sm">
                    <Swords size={14} /> {tr('Соққы (1⚡)', 'Атака (1⚡)')}
                  </button>
                  <button type="button" disabled={clash.energy < 1} onClick={() => handleClashMove('shield')} className="lgx-pill lgx-pill--ghost lgx-pill--sm">
                    <Shield size={14} /> {tr('Қалқан (1⚡)', 'Щит (1⚡)')}
                  </button>
                  <button type="button" disabled={clash.energy < 2} onClick={() => handleClashMove('ultimate')} className="lgx-pill lgx-pill--sm">
                    <Zap size={14} /> {tr(`Ульта${quizCharged ? ' x1.5!' : ''} (2⚡)`, `Ульта${quizCharged ? ' x1.5!' : ''} (2⚡)`)}
                  </button>
                  {!quizCharged && (
                    <button
                      type="button"
                      onClick={() => setQuizBonusCard(playerSquad[selectedUnitIdx] || playerSquad[0])}
                      className="lgx-pill lgx-pill--ghost lgx-pill--sm"
                    >
                      🧠 {tr('ҰБТ сұрақ (x1.5 Ульта)', 'Вопрос (x1.5 Ульта)')}
                    </button>
                  )}
                  <button type="button" onClick={() => handleClashMove('endTurn')} className="lgx-pill lgx-pill--ghost lgx-pill--sm ml-auto">
                    {tr('Жүрісті аяқтау', 'Конец хода')}
                  </button>
                </div>
              )}

              <div className="lgx-surface p-3 text-xs opacity-85 space-y-1">
                {clash.log.map((l, i) => (
                  <div key={i}>{l}</div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Inspect / Upgrade / Showcase Modal */}
      {inspectCard && (
        <div
          className="fixed inset-0 z-50 bg-black/75 grid place-items-center p-4"
          style={{ backdropFilter: 'blur(8px)', WebkitBackdropFilter: 'blur(8px)' }}
          onClick={() => setInspectCard(null)}
        >
          <div
            className="lgx-surface w-full max-w-xl p-5 sm:p-6 flex flex-col sm:flex-row gap-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="shrink-0 mx-auto">
              <LegendCardView
                card={inspectCard}
                lang={language}
                locked={!store.owned[inspectCard.id]}
                stars={store.owned[inspectCard.id]?.stars || 1}
                copies={store.owned[inspectCard.id]?.copies || 0}
                pinned={store.showcaseIds.includes(inspectCard.id)}
              />
            </div>

            <div className="flex-1 flex flex-col gap-3">
              <div>
                <h2 className="b-display text-xl m-0">{inspectCard.name[language]}</h2>
                <div className="text-xs font-bold text-amber-400 mt-0.5">{inspectCard.era[language]}</div>
              </div>
              <p className="text-sm leading-relaxed m-0 opacity-90">{inspectCard.lore[language]}</p>
              <div className="p-2.5 rounded-xl bg-amber-400/10 border border-amber-400/30 text-xs font-bold text-amber-300">
                ⚡ {inspectCard.perk[language]}
              </div>

              {store.owned[inspectCard.id] ? (
                <div className="flex flex-wrap gap-2 mt-auto">
                  <button type="button" onClick={() => handleToggleShowcase(inspectCard.id)} className="lgx-pill lgx-pill--sm">
                    {store.showcaseIds.includes(inspectCard.id)
                      ? tr('★ Витринадан алу', '★ Убрать с витрины')
                      : tr('★ Витринаға қою (Топ-3)', '★ В витрину профиля')}
                  </button>
                  {store.owned[inspectCard.id].stars < 5 && (
                    <button
                      type="button"
                      disabled={store.owned[inspectCard.id].copies < store.owned[inspectCard.id].stars + 1}
                      onClick={() => handleUpgradeStar(inspectCard.id)}
                      className="lgx-pill lgx-pill--ghost lgx-pill--sm"
                    >
                      ⬆️ {tr('Жұлдыз көтеру', 'Апгрейд ★')} ({store.owned[inspectCard.id].copies}/
                      {store.owned[inspectCard.id].stars + 1})
                    </button>
                  )}
                </div>
              ) : (
                <div className="text-xs font-bold opacity-65 mt-auto">
                  🔒 {tr('Бустер-пактан ашып ал!', 'Выбей эту легенду из бустер-пака!')}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 3v3 Quiz Charge Modal */}
      {quizBonusCard && (
        <div
          className="fixed inset-0 z-50 bg-black/75 grid place-items-center p-4"
          style={{ backdropFilter: 'blur(8px)', WebkitBackdropFilter: 'blur(8px)' }}
          onClick={() => setQuizBonusCard(null)}
        >
          <div className="lgx-surface w-full max-w-md p-5 space-y-3" onClick={(e) => e.stopPropagation()}>
            <div className="b-kicker text-amber-400">
              ⚡ {tr('Дұрыс жауап = x1.5 УЛЬТА!', 'Верный ответ — заряди x1.5 УЛЬТУ!')}
            </div>
            <h3 className="text-base font-black m-0">{quizBonusCard.examQuestion[language].q}</h3>
            <div className="grid gap-2">
              {quizBonusCard.examQuestion[language].options.map((opt, idx) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => {
                    if (idx === quizBonusCard.examQuestion[language].answerIndex) setQuizCharged(true);
                    setQuizBonusCard(null);
                  }}
                  className="lgx-pill lgx-pill--ghost lgx-pill--sm w-full justify-start"
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {gateReason && <ProGate reason={gateReason} onClose={() => setGateReason(null)} />}
    </div>
  );
};
