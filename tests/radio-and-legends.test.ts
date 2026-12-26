import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  GALACTIC_PITY_LIMIT,
  LEGENDS_CATALOG,
  computeAvailablePacks,
  createClashMatch,
  createSeededRng,
  defaultStore,
  resolveClashAction,
  rollBoosterPack,
  shuffleFisherYates,
} from '../src/features/legends/legendsData';
import { DEMO_RADIO_EPISODES, MNEMONIC_TRACKS } from '../src/features/radio/radioData';
import { FREE_RADIO_LIFETIME, PRO_RADIO_DAILY } from '../server/squadRadio';
import { detectNavigationIntent } from '../src/features/omni/omniActions';

test('All 22 Legends have valid realistic portrait sources or atlas coords, OVR 85..99, and bilingual lore/quiz', () => {
  assert.equal(LEGENDS_CATALOG.length, 22);
  const publicDir = path.resolve('public');

  for (const card of LEGENDS_CATALOG) {
    assert.ok(card.ovr >= 85 && card.ovr <= 99, `${card.id} OVR out of bounds: ${card.ovr}`);
    assert.ok(card.name.kk.trim().length > 0 && card.name.ru.trim().length > 0);
    assert.ok(card.lore.kk.trim().length > 10 && card.lore.ru.trim().length > 10);
    assert.ok(card.examQuestion.kk.options.length >= 3);
    assert.ok(card.examQuestion.ru.options.length >= 3);

    if (card.portrait.kind === 'atlas') {
      assert.ok(card.portrait.row >= 0 && card.portrait.row <= 2);
      assert.ok(card.portrait.col >= 0 && card.portrait.col <= 2);
      const atlasFile = path.join(publicDir, 'legends', `atlas-${card.portrait.atlas}.webp`);
      assert.ok(fs.existsSync(atlasFile), `Missing atlas file ${atlasFile}`);
    } else {
      const imgFile = path.join(publicDir, card.portrait.src.replace(/^\//, ''));
      assert.ok(fs.existsSync(imgFile), `Missing portrait reconstruction ${imgFile}`);
    }
  }
});

test('Gacha pack roller honors 5-card output, pity guarantee (25 Galactic), and Fisher-Yates uniformity', () => {
  const rng = createSeededRng(424242);
  let store = defaultStore();
  let gotGalacticIn25 = false;

  for (let i = 0; i < GALACTIC_PITY_LIMIT; i++) {
    const res = rollBoosterPack('daily', store, rng);
    assert.equal(res.pulled.length, 5);
    if (res.pulled.some((c) => c.rarity === 'galactic')) gotGalacticIn25 = true;
    store = res.nextStore;
  }
  assert.equal(gotGalacticIn25, true, '25 pulls must trigger Galactic within limit');
  assert.equal(store.totalOpened, GALACTIC_PITY_LIMIT);

  // Chi-square uniformity on 4-card deck over 12,000 shuffles (24 permutations -> expected 500 each)
  const counts: Record<string, number> = {};
  const deck = ['A', 'B', 'C', 'D'];
  for (let i = 0; i < 12000; i++) {
    const k = shuffleFisherYates(deck, rng).join('');
    counts[k] = (counts[k] || 0) + 1;
  }
  assert.equal(Object.keys(counts).length, 24);
  const expected = 500;
  let chi2 = 0;
  for (const c of Object.values(counts)) {
    chi2 += ((c - expected) * (c - expected)) / expected;
  }
  assert.ok(chi2 < 41, `Shuffle bias detected: chi2=${chi2}`);
});

test('3v3 Legend Clash terminates cleanly within 200 random legal actions with non-negative HP', () => {
  const rng = createSeededRng(1337);
  const starter = LEGENDS_CATALOG.slice(0, 3);
  let match = createClashMatch(starter, 999);

  for (let step = 0; step < 200 && !match.winner; step++) {
    const aliveIdx = match.player.findIndex((u) => u.hp > 0);
    const r = rng();
    const act = match.energy >= 2 && r < 0.45 ? 'ultimate' : r < 0.7 ? 'attack' : r < 0.9 ? 'shield' : 'endTurn';
    match = resolveClashAction(match, act, aliveIdx >= 0 ? aliveIdx : 0, act === 'ultimate' && r < 0.25);
    for (const u of [...match.player, ...match.enemy]) {
      assert.ok(u.hp >= 0 && u.hp <= u.maxHp);
      assert.ok(u.shield >= 0);
    }
  }
  assert.ok(match.winner === 'player' || match.winner === 'enemy', '3v3 match must finish');
});

test('Radio quotas (1 Free lifetime, 3 Pro daily), demo show, 6 Phonk/Lo-Fi tracks & Omni autopilot routing', () => {
  assert.equal(FREE_RADIO_LIFETIME, 1);
  assert.equal(PRO_RADIO_DAILY, 3);
  assert.ok(DEMO_RADIO_EPISODES.kk.turns.length >= 6);
  assert.ok(DEMO_RADIO_EPISODES.ru.turns.length >= 6);
  assert.equal(MNEMONIC_TRACKS.length, 6);
  for (const trk of MNEMONIC_TRACKS) {
    assert.equal(trk.bars.length, 8);
  }

  // Unclaimed pack rewards
  const freePacks = computeAvailablePacks({ store: defaultStore(), todayStr: '2026-11-28', streak: 3, totalQuestions: 20, pro: false });
  const proPacks = computeAvailablePacks({ store: defaultStore(), todayStr: '2026-11-28', streak: 3, totalQuestions: 20, pro: true });
  assert.ok(proPacks.length > freePacks.length);

  // Autopilot routing for new tabs
  assert.equal(detectNavigationIntent('открой 3д радио')?.target.tab, 'squad_radio');
  assert.equal(detectNavigationIntent('открой паки легенд')?.target.tab, 'legends_gacha');
});
