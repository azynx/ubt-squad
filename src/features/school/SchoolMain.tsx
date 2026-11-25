import React, { useEffect, useRef, useState } from 'react';
import { collection, getDocs, limit, orderBy, query } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { useApp } from '../../context/AppContext';
import { useShellLanguage } from '../../components/shell/navigation';
import { apiFetch } from '../../lib/apiFetch';
import { useMeDoc } from '../clans/data';
import { altynBalance } from '../clans/model';
import { OPEN_SUBJECT_KEY } from '../subjectHub/routing';
import { FACE, PIX, ROOMS, SPOTS, WORLD, roomAt, roomName, type Spot } from './map';
import { ENERGY_LOW, ENERGY_MAX, nearestSpot, newMe, step, type Me } from './engine';
import { WINDOWS, paintWorld } from './paint';
import { TREE, TREES, treeSprite } from './yard';
import { PARK_TREES, drawParkLive } from './park';
import { drawStudent, drawTag, type Look } from './sprites';
import { usePresence, type Other, type PresenceState } from './presence';
import { RESULT_KEY, loadSave, startSession, storeSave, fmtMinutes, type SchoolSave } from './session';
import { Canteen, Leaderboard, LookPicker, StudyPicker, type StudyChoice } from './SchoolPanels';
import { ChessPanel } from './ChessPanel';
import { MapPanel } from './MapPanel';
import { PianoPanel } from './PianoPanel';
import { useMyChessGames } from './chessGames';
import type { MenuItem } from './menu';
import './school.css';

// Mini-games load only when opened, so the school itself stays light.
const RunnerGame = React.lazy(() => import('./games/RunnerGame').then((m) => ({ default: m.RunnerGame })));
const DanceGame = React.lazy(() => import('./games/DanceGame').then((m) => ({ default: m.DanceGame })));
const CalmGame = React.lazy(() => import('./games/CalmGame').then((m) => ({ default: m.CalmGame })));
const PartyGames = React.lazy(() => import('./games/PartyGames').then((m) => ({ default: m.PartyGames })));
const LabGame = React.lazy(() => import('./games/LabGame').then((m) => ({ default: m.LabGame })));

type PanelKind = Spot['kind'];
/** Panels that are a break from studying: energy slowly comes back while they are open. */
const BREAK: PanelKind[] = ['piano', 'chess', 'dance', 'runner', 'calm', 'party', 'lab'];
const ALL_TREES = [...TREES, ...PARK_TREES];
const MINI_W = 150, MINI_H = Math.round((WORLD.h * MINI_W) / WORLD.w);
const POS_KEY = 'squad-school-pos';
const STEP = 1 / 60;

let worldCache: HTMLCanvasElement | null = null;
// Dust in the daylight beams under each window (same spacing as the painted windows).
const MOTES = WINDOWS.flatMap((w) => [0, 1, 2, 3, 4].map((k) => ({ x: w.x + 10 + k * (w.w / 5), y: w.y + FACE + 40 + k * 26, p: k * 1.7 + w.x })));
const world = () => (worldCache ||= paintWorld());

const HINT: Record<Spot['kind'], [string, string]> = {
  study: ['Оқу үшін E', 'E — учиться'], eat: ['Асхана · E', 'Столовая · E'], rest: ['Демалу · E', 'Отдохнуть · E'],
  board: ['Көшбасшылар · E', 'Лидеры · E'], lab: ['Зертхана · E', 'Лаборатория · E'],
  piano: ['Пианино ойнау · E', 'Играть на пианино · E'], chess: ['Шахмат ойнау · E', 'Играть в шахматы · E'],
  shop: ['🛒 Дүкенге кіру · E', '🛒 Зайти в магазин · E'], dance: ['🪩 Билеу! · E', '🪩 Танцевать! · E'], runner: ['🏃 Жүгіруді бастау · E', '🏃 Начать забег · E'],
  calm: ['🌿 Антистресс · E', '🌿 Антистресс · E'], party: ['🎲 Сынып ойындары · E', '🎲 Игры для класса · E'],
};
/** Places that open a game: their button is bigger and pulses, and entering them says so once. */
const GAME_KINDS: PanelKind[] = ['dance', 'runner', 'calm', 'party', 'shop', 'lab'];
const SIGNS = SPOTS.filter((s) => s.sign);
const TOUCH = typeof window !== 'undefined' && !!window.matchMedia?.('(pointer: coarse)').matches;
const hintText = (kind: PanelKind, lang: 'kk' | 'ru') => { const h = HINT[kind][lang === 'ru' ? 1 : 0]; return TOUCH ? h.replace(' · E', ' ▶') : h; };

export default function SchoolMain() {
  const { firebaseUser, currentUser, currentGroup, setActiveTab } = useApp();
  const [lang] = useShellLanguage();
  const L = (kk: string, ru: string) => (lang === 'ru' ? ru : kk);
  const uid = firebaseUser?.uid || 'guest';
  const meDoc = useMeDoc(firebaseUser?.uid);
  const balance = meDoc.loaded ? altynBalance(meDoc.xp, meDoc.altynSpent) : null;

  const [save, setSave] = useState<SchoolSave>(() => loadSave(uid));
  const saveRef = useRef(save); saveRef.current = save;
  const [panel, setPanel] = useState<{ kind: PanelKind; spot?: Spot } | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [buying, setBuying] = useState<string | null>(null);
  const [onlineList, setOnlineList] = useState<Other[]>([]);
  const [map, setMap] = useState<{ me: { x: number; y: number }; others: Other[] } | null>(null);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const miniRef = useRef<HTMLCanvasElement>(null);
  const hud = { energy: useRef<HTMLDivElement>(null), energyNum: useRef<HTMLSpanElement>(null), room: useRef<HTMLSpanElement>(null), hint: useRef<HTMLButtonElement>(null), online: useRef<HTMLSpanElement>(null) };
  const knob = useRef<HTMLDivElement>(null);
  const meRef = useRef<Me>(newMe(save.energy));
  const panelRef = useRef(panel); panelRef.current = panel;
  const topRef = useRef<string[]>([]);
  const greeted = useRef(new Set<string>());

  const profile = save.look && firebaseUser ? {
    uid: firebaseUser.uid, name: String(currentUser.displayName || currentUser.name || 'Студент'), look: save.look,
    clanId: meDoc.clanId, groupId: currentGroup?.id && currentGroup.id !== 'group-koktuma' ? currentGroup.id : null,
  } : null;
  const presence = usePresence(profile);
  const chessGames = useMyChessGames(firebaseUser?.uid);
  const presenceRef = useRef(presence); presenceRef.current = presence;
  const profileRef = useRef(profile); profileRef.current = profile;

  useEffect(() => { const s = loadSave(uid); meRef.current.energy = s.energy; setSave(s); }, [uid]);

  // Back from a study session: stand where you left, show what was counted.
  useEffect(() => {
    try {
      const pos = JSON.parse(sessionStorage.getItem(POS_KEY) || 'null');
      if (pos && Number.isFinite(pos.x) && Number.isFinite(pos.y)) { meRef.current.x = pos.x; meRef.current.y = pos.y; meRef.current.room = roomAt(pos.x, pos.y); }
      sessionStorage.removeItem(POS_KEY);
      const res = JSON.parse(sessionStorage.getItem(RESULT_KEY) || 'null');
      sessionStorage.removeItem(RESULT_KEY);
      if (res && Number.isFinite(res.minutes)) {
        meRef.current.energy = loadSave(uid).energy;
        flash(res.minutes > 0 ? L(`+${res.minutes} мин оқу есептелді 📚`, `+${res.minutes} мин учёбы засчитано 📚`) : L('1 минуттан аз: есептелмеді', 'Меньше минуты: не засчитано'));
      }
    } catch { /* nothing saved */ }
    getDocs(query(collection(db, 'users'), orderBy('weeklyXp', 'desc'), limit(3)))
      .then((s) => { topRef.current = s.docs.map((d) => String(d.data().displayName || d.data().name || '—').slice(0, 18)); })
      .catch(() => {});
  }, []);

  const flash = (text: string) => { setToast(text); window.setTimeout(() => setToast((t) => (t === text ? null : t)), 2600); };

  // Keep energy saved (a reload or a crash does not refill it).
  useEffect(() => {
    // Save outside the state updater: storing notifies other components (the return pill).
    const keep = () => { const next = { ...saveRef.current, energy: meRef.current.energy }; storeSave(uid, next); setSave(next); };
    const id = window.setInterval(keep, 5000);
    return () => { window.clearInterval(id); keep(); };
  }, [uid]);

  const act = () => {
    if (panelRef.current) return;
    const me = meRef.current;
    const spot = nearestSpot(me);
    if (!spot) return;
    if (spot.kind === 'rest') {
      me.x = spot.x; me.y = spot.y; me.resting = true; me.dir = 'down';
      flash(L('Демалып жатырсың… энергия толады ⚡', 'Отдыхаешь… энергия восполняется ⚡'));
      return;
    }
    setPanel({ kind: spot.kind, spot });
  };
  const actRef = useRef(act); actRef.current = act;

  // The game loop: fixed-step rules, then one draw per frame. Paused while the tab is hidden.
  useEffect(() => {
    if (!save.look) return;
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext('2d', { alpha: false })!;
    const mini = miniRef.current?.getContext('2d') || null;
    const look = save.look;
    const me = meRef.current;
    const keys = new Set<string>();
    const stick = { id: -1, ox: 0, oy: 0, x: 0, y: 0 };
    let vw = 0, vh = 0, dpr = 1, zoom = 1;
    const resize = () => {
      const r = canvas.getBoundingClientRect();
      dpr = Math.min(2, window.devicePixelRatio || 1);
      vw = r.width; vh = r.height;
      canvas.width = Math.round(vw * dpr); canvas.height = Math.round(vh * dpr);
      // Whole screen pixels per art pixel keep the pixel art crisp.
      const target = Math.max(0.7, Math.min(1.2, Math.min(vw, vh) / 620));
      zoom = Math.max(2, Math.round(PIX * target * dpr)) / (PIX * dpr);
    };
    resize();
    const ro = new ResizeObserver(resize); ro.observe(canvas);
    // Intro: the camera glides from the great hall down to the entrance.
    const cam = { x: 1360, y: 1300 };
    const born = performance.now();

    const down = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement | null)?.closest?.('input,textarea')) return;
      if (e.key === 'Escape') { setPanel(null); setMap(null); return; }
      if (e.key === 'm' || e.key === 'M' || e.key === 'ь' || e.key === 'Ь') { openMapRef.current(); return; }
      if (panelRef.current) return;
      if (['e', 'E', 'у', 'У', ' ', 'Enter'].includes(e.key)) { e.preventDefault(); actRef.current(); return; }
      keys.add(e.code);
      if (e.code.startsWith('Arrow')) e.preventDefault();
    };
    const up = (e: KeyboardEvent) => keys.delete(e.code);
    const blur = () => keys.clear();
    const pDown = (e: PointerEvent) => {
      if (panelRef.current || stick.id !== -1) return;
      stick.id = e.pointerId; stick.ox = e.clientX; stick.oy = e.clientY; stick.x = 0; stick.y = 0;
      canvas.setPointerCapture(e.pointerId);
      if (knob.current) { knob.current.style.display = 'block'; knob.current.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`; }
    };
    const pMove = (e: PointerEvent) => {
      if (e.pointerId !== stick.id) return;
      const dx = e.clientX - stick.ox, dy = e.clientY - stick.oy, d = Math.hypot(dx, dy), max = 46;
      const k = d > max ? max / d : 1;
      stick.x = (dx * k) / max; stick.y = (dy * k) / max;
      knob.current?.style.setProperty('--kx', `${dx * k}px`); knob.current?.style.setProperty('--ky', `${dy * k}px`);
    };
    const pUp = (e: PointerEvent) => {
      if (e.pointerId !== stick.id) return;
      stick.id = -1; stick.x = 0; stick.y = 0;
      if (knob.current) knob.current.style.display = 'none';
    };
    window.addEventListener('keydown', down); window.addEventListener('keyup', up); window.addEventListener('blur', blur);
    canvas.addEventListener('pointerdown', pDown); canvas.addEventListener('pointermove', pMove);
    canvas.addEventListener('pointerup', pUp); canvas.addEventListener('pointercancel', pUp);

    let raf = 0, last = performance.now(), acc = 0, hudAt = 0, miniAt = 0;
    const input = () => {
      if (panelRef.current) return [0, 0];
      let x = stick.x, y = stick.y;
      if (keys.has('KeyA') || keys.has('ArrowLeft')) x -= 1;
      if (keys.has('KeyD') || keys.has('ArrowRight')) x += 1;
      if (keys.has('KeyW') || keys.has('ArrowUp')) y -= 1;
      if (keys.has('KeyS') || keys.has('ArrowDown')) y += 1;
      return [Math.max(-1, Math.min(1, x)), Math.max(-1, Math.min(1, y))];
    };

    const frame = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000); last = now; acc += dt;
      const [ix, iy] = input();
      while (acc >= STEP) { step(me, ix, iy, STEP); acc -= STEP; }
      // Music and chess are a break: energy comes back slowly while playing.
      const playing = !!panelRef.current && BREAK.includes(panelRef.current.kind);
      if (playing) me.energy = Math.min(ENERGY_MAX, me.energy + dt * 0.35);
      const p = presenceRef.current;
      p.advance(dt);
      const state: PresenceState = playing ? 'play' : me.resting ? 'rest' : panelRef.current?.kind === 'eat' ? 'eat' : 'walk';
      p.publish(me, state);

      // Camera: smooth follow (frame-rate independent), clamped to the school.
      const intro = Math.min(1, (now - born) / 1400);
      const f = intro < 1 ? 0.02 + intro * 0.08 : 1 - Math.exp(-dt * 7);
      cam.x += (me.x - cam.x) * f; cam.y += (me.y - 20 - cam.y) * f;
      const ww = vw / zoom, wh = vh / zoom;
      let sx = ww >= WORLD.w ? (WORLD.w - ww) / 2 : Math.max(0, Math.min(WORLD.w - ww, cam.x - ww / 2));
      let sy = wh >= WORLD.h ? (WORLD.h - wh) / 2 : Math.max(0, Math.min(WORLD.h - wh, cam.y - wh / 2));
      // Snap the view to the art-pixel grid so pixels never shimmer while walking.
      sx = Math.round(sx / PIX) * PIX; sy = Math.round(sy / PIX) * PIX;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = '#070b18'; ctx.fillRect(0, 0, vw, vh);
      ctx.setTransform(dpr * zoom, 0, 0, dpr * zoom, -sx * dpr * zoom, -sy * dpr * zoom);
      const x0 = Math.max(0, sx), y0 = Math.max(0, sy), x1 = Math.min(WORLD.w, sx + ww), y1 = Math.min(WORLD.h, sy + wh);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(world(), x0 / PIX, y0 / PIX, (x1 - x0) / PIX, (y1 - y0) / PIX, x0, y0, x1 - x0, y1 - y0);

      const t = now / 1000;
      // Fountain water ripples.
      ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1.5;
      for (let i = 0; i < 3; i++) { const r = 16 + ((t * 18 + i * 14) % 42); ctx.globalAlpha = 1 - r / 58; ctx.beginPath(); ctx.arc(1360, 850, r, 0, Math.PI * 2); ctx.stroke(); }
      // Sparkles on the fountain jet.
      for (let i = 0; i < 6; i++) {
        const a = t * 1.3 + i * 1.05, r = 6 + ((t * 30 + i * 9) % 12);
        ctx.globalAlpha = 0.9 - r / 20; ctx.fillStyle = '#ffffff';
        ctx.fillRect(1360 + Math.cos(a) * r - 1, 850 + Math.sin(a) * r - 1, 2, 2);
      }
      const inView = (x: number, y: number, m = 120) => x > sx - m && x < sx + ww + m && y > sy - m && y < sy + wh + m;
      // Dust drifting in the window light.
      ctx.fillStyle = '#fff6d8';
      for (const d of MOTES) {
        if (!inView(d.x, d.y)) continue;
        ctx.globalAlpha = 0.25 + Math.sin(t * 1.5 + d.p) * 0.2;
        ctx.fillRect(d.x + Math.sin(t * 0.4 + d.p) * 14, d.y + Math.cos(t * 0.3 + d.p) * 10, 2, 2);
      }
      // Steam over the canteen counter.
      if (inView(2130, 600, 200)) {
        for (let i = 0; i < 5; i++) {
          const k = (t * 0.5 + i * 0.2) % 1;
          ctx.globalAlpha = (1 - k) * 0.35; ctx.fillStyle = '#ffffff';
          ctx.beginPath(); ctx.arc(2020 + i * 55 + Math.sin(t * 2 + i) * 4, 615 - k * 40, 5 + k * 8, 0, Math.PI * 2); ctx.fill();
        }
      }
      // The fireplace flickers.
      if (inView(126, 1030, 200)) {
        const f = 0.22 + Math.sin(t * 9) * 0.04 + Math.sin(t * 23) * 0.03;
        const g = ctx.createRadialGradient(130, 1030, 4, 130, 1030, 110);
        g.addColorStop(0, `rgba(255,150,60,${f})`); g.addColorStop(1, 'rgba(255,150,60,0)');
        ctx.globalAlpha = 1; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(130, 1030, 110, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
      drawParkLive(ctx, t, inView);
      // Live top three on the hall board.
      if (topRef.current.length) {
        ctx.font = '700 10px Manrope, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#f4e3b0';
        ctx.fillText(topRef.current.map((n, i) => `${['🥇', '🥈', '🥉'][i]} ${n}`).join('   '), 1360, 636, 336);
      }
      // The spot within reach pulses.
      const spot = panelRef.current ? null : nearestSpot(me);
      if (spot) {
        ctx.strokeStyle = `rgba(232,201,122,${0.55 + Math.sin(t * 6) * 0.3})`; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(spot.x, spot.y, 18 + Math.sin(t * 6) * 2, 0, Math.PI * 2); ctx.stroke();
      }

      // Students, drawn back to front.
      const people: { y: number; draw: () => void }[] = [];
      const myGroup = profileRef.current?.groupId, myClan = profileRef.current?.clanId;
      for (const o of p.others.current.values()) {
        if (o.x < sx - 40 || o.x > sx + ww + 40 || o.y < sy - 70 || o.y > sy + wh + 40) continue;
        const ring = myGroup && o.groupId === myGroup ? '#5ee38f' : myClan && o.clanId === myClan ? '#ffe14d' : undefined;
        people.push({ y: o.y, draw: () => {
          drawStudent(ctx, o.look, o.dir, o.walk, o.moving, o.x, o.y, ring);
          drawTag(ctx, `${o.state === 'study' ? '📖 ' : o.state === 'rest' ? '💤 ' : o.state === 'play' ? '🎮 ' : ''}${o.name}`, o.x, o.y, ring || '#fff');
        } });
      }
      for (const [tx, ty] of ALL_TREES) {
        if (tx < sx - 80 || tx > sx + ww + 80 || ty < sy - 20 || ty > sy + wh + 160) continue;
        people.push({ y: ty, draw: () => ctx.drawImage(treeSprite(), tx - TREE.ax, ty - TREE.ay, TREE.w, TREE.h) });
      }
      people.push({ y: me.y, draw: () => {
        drawStudent(ctx, look, me.dir, me.walk, me.moving, me.x, me.y, '#7cb7ff');
        drawTag(ctx, `${me.resting ? '💤 ' : ''}${L('Сен', 'Ты')}`, me.x, me.y, '#bcd7ff');
      } });
      people.sort((a, b) => a.y - b.y).forEach((q) => q.draw());

      // Floating signs over the game places, so they can be found from afar.
      if (!panelRef.current) for (const s of SIGNS) {
        const g = s.sign!;
        if (!inView(g.x, g.y, 160)) continue;
        const here = spot?.id === s.id;
        const label = `${g.icon} ${lang === 'ru' ? g.ru : g.kk}${here ? (TOUCH ? ' ▶' : ' · E') : ''}`;
        const y = g.y + Math.sin(t * 3 + g.x * 0.01) * 4;
        ctx.font = '800 14px Manrope, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        const w = ctx.measureText(label).width + 24;
        ctx.fillStyle = here ? '#ffd24a' : 'rgba(11,18,38,0.9)'; ctx.strokeStyle = '#ffd24a'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.roundRect(g.x - w / 2, y - 14, w, 28, 14); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(g.x - 7, y + 13); ctx.lineTo(g.x + 7, y + 13); ctx.lineTo(g.x, y + 22); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = here ? '#1a1406' : '#fff'; ctx.fillText(label, g.x, y + 1);
      }

      // HUD through refs, a few times a second (no React re-render per frame).
      if (now - hudAt > 200) {
        hudAt = now;
        const pct = (me.energy / ENERGY_MAX) * 100;
        if (hud.energy.current) { hud.energy.current.style.width = `${pct}%`; hud.energy.current.dataset.low = String(me.energy < ENERGY_LOW); }
        if (hud.energyNum.current) hud.energyNum.current.textContent = String(Math.round(me.energy));
        if (hud.room.current) hud.room.current.textContent = roomName(me.room, lang);
        if (hud.online.current) hud.online.current.textContent = String(p.others.current.size + 1);
        if (hud.hint.current) {
          hud.hint.current.textContent = spot ? hintText(spot.kind, lang) : '';
          hud.hint.current.dataset.on = String(!!spot);
          hud.hint.current.dataset.big = String(!!spot && GAME_KINDS.includes(spot.kind));
        }
        // The first time you walk into a game place, say what it is and how to start.
        if (spot && GAME_KINDS.includes(spot.kind) && !greeted.current.has(spot.id)) {
          greeted.current.add(spot.id);
          const name = spot.sign ? `${spot.sign.icon} ${lang === 'ru' ? spot.sign.ru : spot.sign.kk}` : '';
          flash(TOUCH ? L(`${name}! Бастау үшін төмендегі батырманы бас`, `${name}! Нажми кнопку внизу, чтобы начать`) : L(`${name}! Бастау үшін E бас`, `${name}! Нажми E, чтобы начать`));
        }
      }
      if (mini && now - miniAt > 400) {
        miniAt = now;
        const k = MINI_W / WORLD.w;
        mini.setTransform(1, 0, 0, 1, 0, 0); mini.clearRect(0, 0, MINI_W, MINI_H);
        mini.fillStyle = 'rgba(30,40,70,0.9)'; mini.fillRect(0, 0, MINI_W, MINI_H);
        mini.fillStyle = 'rgba(95,158,79,0.8)'; mini.fillRect(0, 1640 * k, MINI_W, MINI_H - 1640 * k);
        mini.fillStyle = 'rgba(255,79,216,0.6)'; mini.fillRect(260 * k, 2220 * k, 520 * k, 360 * k);
        mini.fillStyle = 'rgba(232,65,79,0.8)'; mini.fillRect(1760 * k, 2160 * k, 320 * k, 170 * k);
        mini.fillStyle = 'rgba(230,214,184,0.8)'; mini.fillRect(0, 1480 * k, 150, 160 * k);
        mini.fillStyle = 'rgba(201,162,74,0.35)';
        for (const r of ROOMS) mini.fillRect(r.x * k, r.y * k, r.w * k, r.h * k);
        mini.font = '9px sans-serif'; mini.textAlign = 'center'; mini.textBaseline = 'middle';
        for (const s of SIGNS) mini.fillText(s.sign!.icon, s.sign!.x * k, (s.zone ? s.zone.y + s.zone.h / 2 : s.y) * k);
        mini.fillStyle = '#5ee38f';
        for (const o of p.others.current.values()) mini.fillRect(o.x * k - 1.5, o.y * k - 1.5, 3, 3);
        mini.fillStyle = '#fff'; mini.beginPath(); mini.arc(me.x * k, me.y * k, 3, 0, Math.PI * 2); mini.fill();
      }
      raf = requestAnimationFrame(frame);
    };
    const start = () => { cancelAnimationFrame(raf); last = performance.now(); acc = 0; raf = requestAnimationFrame(frame); };
    const vis = () => { if (document.hidden) { cancelAnimationFrame(raf); keys.clear(); } else start(); };
    document.addEventListener('visibilitychange', vis);
    start();
    return () => {
      cancelAnimationFrame(raf); ro.disconnect();
      document.removeEventListener('visibilitychange', vis);
      window.removeEventListener('keydown', down); window.removeEventListener('keyup', up); window.removeEventListener('blur', blur);
      canvas.removeEventListener('pointerdown', pDown); canvas.removeEventListener('pointermove', pMove);
      canvas.removeEventListener('pointerup', pUp); canvas.removeEventListener('pointercancel', pUp);
    };
  }, [save.look, lang]);

  // Refresh the "now in school" list only while the board is open.
  useEffect(() => {
    if (panel?.kind !== 'board' && panel?.kind !== 'chess') return;
    const pull = () => setOnlineList([...presence.others.current.values()]);
    pull();
    const id = window.setInterval(pull, 3000);
    return () => window.clearInterval(id);
  }, [panel?.kind]);

  const openMap = () => setMap({ me: { x: meRef.current.x, y: meRef.current.y }, others: [...presence.others.current.values()] });
  const openMapRef = useRef(openMap); openMapRef.current = openMap;

  const pickLook = (look: Look) => {
    const next = { ...save, look };
    storeSave(uid, next); setSave(next);
  };

  const startStudy = (c: StudyChoice) => {
    const me = meRef.current;
    try { sessionStorage.setItem(POS_KEY, JSON.stringify({ x: me.x, y: me.y })); } catch { /* ignore */ }
    if (c.subject) { try { sessionStorage.setItem(OPEN_SUBJECT_KEY, c.subject); } catch { /* the list opens instead */ } }
    storeSave(uid, { ...save, energy: me.energy });
    presence.publish(me, 'study', true);
    presence.keep.current = true;
    startSession(c.label, c.tab);
    setPanel(null);
    setActiveTab(c.tab);
  };

  const buy = async (m: MenuItem) => {
    setBuying(m.id);
    try {
      const res = await apiFetch('/api/school/buy', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ item: m.id }) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || L('Қате шықты. Қайта көр.', 'Ошибка. Попробуй ещё раз.'));
      meRef.current.energy = Math.min(ENERGY_MAX, meRef.current.energy + m.energy);
      flash(`${m.emoji} ${m[lang]}: ⚡ +${m.energy}`);
      setPanel(null);
    } catch (e: any) {
      flash(e?.message || L('Қате шықты.', 'Ошибка.'));
    } finally { setBuying(null); }
  };

  return (
    <div className="sch-root">
      <canvas ref={canvasRef} className="sch-canvas" aria-label={L('SQUAD мектебі', 'Школа SQUAD')} />
      <div className="sch-vignette" aria-hidden />
      <div ref={knob} className="sch-knob" aria-hidden><i /></div>

      {save.look && (
        <>
          <div className="sch-hud">
            <button className="sch-exit" onClick={() => setActiveTab('dashboard')}>← {L('Платформа', 'Платформа')}</button>
            <div className="sch-chip"><span ref={hud.room} /></div>
            <div className="sch-chip sch-energy" title={L('Энергия', 'Энергия')}>⚡<div className="sch-bar"><div ref={hud.energy} /></div><span ref={hud.energyNum} /></div>
            <div className="sch-chip sch-gold">🪙 {balance === null ? '…' : balance.toLocaleString()}</div>
            <div className="sch-chip">📖 {fmtMinutes(save.todayMin, lang)}</div>
            <div className="sch-chip">🟢 <span ref={hud.online}>1</span></div>
          </div>
          <canvas ref={miniRef} width={MINI_W} height={MINI_H} className="sch-mini" role="button" title={L('Картаны ашу (M)', 'Открыть карту (M)')} onClick={openMap} />
          <button ref={hud.hint} className="sch-act" data-on="false" onClick={act} />
          <p className="sch-help">{TOUCH ? L('Картаны ашу үшін оң жақтағы кішкентай картаны бас', 'Нажми на маленькую карту справа, чтобы открыть большую') : L('WASD / көрсеткілер — жүру · E — әрекет · M — карта', 'WASD / стрелки — ходить · E — действие · M — карта')}</p>
        </>
      )}
      <div className="sch-intro" aria-hidden><b>SQUAD ACADEMY</b><span>{L('Ақылдылар мектебі', 'Школа умных')}</span></div>
      {toast && <div className="sch-toast" role="status">{toast}</div>}
      {save.look && panel?.kind !== 'chess' && (chessGames.incoming[0] || chessGames.active) && (
        <button className="sch-chess-call" onClick={() => setPanel({ kind: 'chess' })}>
          {chessGames.active
            ? <>♞ {L('Шахмат ойыны жүріп жатыр', 'Идёт партия в шахматы')} · <b>{L('Ашу', 'Открыть')}</b></>
            : <>♞ <b>{chessGames.incoming[0].whiteName}</b> {L('шахматқа шақырады', 'зовёт в шахматы')} · <b>{L('Ашу', 'Открыть')}</b></>}
        </button>
      )}

      {map && <MapPanel lang={lang} world={world()} me={map.me} others={map.others} onClose={() => setMap(null)} />}
      {!save.look && <LookPicker lang={lang} onPick={pickLook} />}
      {panel?.kind === 'study' && <StudyPicker lang={lang} open={panel.spot?.open || 'pick'} tired={meRef.current.energy < ENERGY_LOW} onStart={startStudy} onClose={() => setPanel(null)} />}
      {(panel?.kind === 'eat' || panel?.kind === 'shop') && <Canteen lang={lang} shop={panel.kind === 'shop'} balance={balance} busy={buying} onBuy={buy} onClose={() => setPanel(null)} />}
      {panel?.kind === 'board' && <Leaderboard lang={lang} others={onlineList} todayMin={save.todayMin} onClose={() => setPanel(null)} />}
      <React.Suspense fallback={<div className="sch-toast" role="status">{L('Жүктелуде…', 'Загрузка…')}</div>}>
        {panel?.kind === 'lab' && <LabGame lang={lang} onClose={() => setPanel(null)} />}
        {panel?.kind === 'runner' && save.look && <RunnerGame lang={lang} look={save.look} onClose={() => setPanel(null)} />}
        {panel?.kind === 'dance' && save.look && <DanceGame lang={lang} look={save.look} onClose={() => setPanel(null)} />}
        {panel?.kind === 'calm' && <CalmGame lang={lang} onClose={() => setPanel(null)} />}
        {panel?.kind === 'party' && <PartyGames lang={lang} onClose={() => setPanel(null)} />}
      </React.Suspense>
      {panel?.kind === 'piano' && <PianoPanel lang={lang} onClose={() => setPanel(null)} />}
      {panel?.kind === 'chess' && <ChessPanel lang={lang} onClose={() => setPanel(null)} uid={firebaseUser?.uid || null} others={onlineList} games={chessGames} online={!panel.spot} />}
    </div>
  );
}
