import React, { useEffect, useRef, useState } from 'react';
import { collection, getDocs, limit, orderBy, query } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { useApp } from '../../context/AppContext';
import { useShellLanguage } from '../../components/shell/navigation';
import { apiFetch } from '../../lib/apiFetch';
import { useMeDoc } from '../clans/data';
import { altynBalance } from '../clans/model';
import { OPEN_SUBJECT_KEY } from '../subjectHub/routing';
import { ROOMS, WORLD, roomName, type Spot } from './map';
import { ENERGY_LOW, ENERGY_MAX, nearestSpot, newMe, step, type Me } from './engine';
import { paintWorld } from './paint';
import { drawStudent, drawTag, type Look } from './sprites';
import { usePresence, type Other, type PresenceState } from './presence';
import { RESULT_KEY, loadSave, startSession, storeSave, fmtMinutes, type SchoolSave } from './session';
import { Canteen, LabSoon, Leaderboard, LookPicker, StudyPicker, type StudyChoice } from './SchoolPanels';
import type { MenuItem } from './menu';
import './school.css';

type PanelKind = 'study' | 'eat' | 'board' | 'lab';
const POS_KEY = 'squad-school-pos';
const STEP = 1 / 60;

let worldCache: HTMLCanvasElement | null = null;
const world = () => (worldCache ||= paintWorld());

const HINT: Record<Spot['kind'], [string, string]> = {
  study: ['Оқу үшін E', 'E — учиться'], eat: ['Асхана · E', 'Столовая · E'], rest: ['Демалу · E', 'Отдохнуть · E'],
  board: ['Көшбасшылар · E', 'Лидеры · E'], lab: ['Зертхана · E', 'Лаборатория · E'],
};

export default function SchoolMain() {
  const { firebaseUser, currentUser, currentGroup, setActiveTab } = useApp();
  const [lang] = useShellLanguage();
  const L = (kk: string, ru: string) => (lang === 'ru' ? ru : kk);
  const uid = firebaseUser?.uid || 'guest';
  const meDoc = useMeDoc(firebaseUser?.uid);
  const balance = meDoc.loaded ? altynBalance(meDoc.xp, meDoc.altynSpent) : null;

  const [save, setSave] = useState<SchoolSave>(() => loadSave(uid));
  const [panel, setPanel] = useState<{ kind: PanelKind; spot?: Spot } | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [buying, setBuying] = useState<string | null>(null);
  const [onlineList, setOnlineList] = useState<Other[]>([]);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const miniRef = useRef<HTMLCanvasElement>(null);
  const hud = { energy: useRef<HTMLDivElement>(null), energyNum: useRef<HTMLSpanElement>(null), room: useRef<HTMLSpanElement>(null), hint: useRef<HTMLButtonElement>(null), online: useRef<HTMLSpanElement>(null) };
  const knob = useRef<HTMLDivElement>(null);
  const meRef = useRef<Me>(newMe(save.energy));
  const panelRef = useRef(panel); panelRef.current = panel;
  const topRef = useRef<string[]>([]);

  const profile = save.look && firebaseUser ? {
    uid: firebaseUser.uid, name: String(currentUser.displayName || currentUser.name || 'Студент'), look: save.look,
    clanId: meDoc.clanId, groupId: currentGroup?.id && currentGroup.id !== 'group-koktuma' ? currentGroup.id : null,
  } : null;
  const presence = usePresence(profile);
  const presenceRef = useRef(presence); presenceRef.current = presence;
  const profileRef = useRef(profile); profileRef.current = profile;

  useEffect(() => { const s = loadSave(uid); meRef.current.energy = s.energy; setSave(s); }, [uid]);

  // Back from a study session: stand where you left, show what was counted.
  useEffect(() => {
    try {
      const pos = JSON.parse(sessionStorage.getItem(POS_KEY) || 'null');
      if (pos && Number.isFinite(pos.x) && Number.isFinite(pos.y)) { meRef.current.x = pos.x; meRef.current.y = pos.y; }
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
    const keep = () => setSave((s) => { const next = { ...s, energy: meRef.current.energy }; storeSave(uid, next); return next; });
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
    setPanel({ kind: spot.kind === 'eat' ? 'eat' : spot.kind === 'board' ? 'board' : spot.kind === 'lab' ? 'lab' : 'study', spot });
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
      zoom = Math.max(0.7, Math.min(1.2, Math.min(vw, vh) / 620));
    };
    resize();
    const ro = new ResizeObserver(resize); ro.observe(canvas);
    // Intro: the camera glides from the great hall down to the entrance.
    const cam = { x: 1360, y: 760 };
    const born = performance.now();

    const down = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement | null)?.closest?.('input,textarea')) return;
      if (e.key === 'Escape') { setPanel(null); return; }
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
      const p = presenceRef.current;
      p.advance(dt);
      const state: PresenceState = me.resting ? 'rest' : panelRef.current?.kind === 'eat' ? 'eat' : 'walk';
      p.publish(me, state);

      // Camera: smooth follow (frame-rate independent), clamped to the school.
      const intro = Math.min(1, (now - born) / 1400);
      const f = intro < 1 ? 0.02 + intro * 0.08 : 1 - Math.exp(-dt * 7);
      cam.x += (me.x - cam.x) * f; cam.y += (me.y - 20 - cam.y) * f;
      const ww = vw / zoom, wh = vh / zoom;
      const sx = ww >= WORLD.w ? (WORLD.w - ww) / 2 : Math.max(0, Math.min(WORLD.w - ww, cam.x - ww / 2));
      const sy = wh >= WORLD.h ? (WORLD.h - wh) / 2 : Math.max(0, Math.min(WORLD.h - wh, cam.y - wh / 2));

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = '#070b18'; ctx.fillRect(0, 0, vw, vh);
      ctx.setTransform(dpr * zoom, 0, 0, dpr * zoom, -sx * dpr * zoom, -sy * dpr * zoom);
      const x0 = Math.max(0, sx), y0 = Math.max(0, sy), x1 = Math.min(WORLD.w, sx + ww), y1 = Math.min(WORLD.h, sy + wh);
      ctx.drawImage(world(), x0, y0, x1 - x0, y1 - y0, x0, y0, x1 - x0, y1 - y0);

      const t = now / 1000;
      // Fountain water ripples.
      ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1.5;
      for (let i = 0; i < 3; i++) { const r = 16 + ((t * 18 + i * 14) % 42); ctx.globalAlpha = 1 - r / 58; ctx.beginPath(); ctx.arc(1360, 850, r, 0, Math.PI * 2); ctx.stroke(); }
      ctx.globalAlpha = 1;
      // Live top three on the hall board.
      if (topRef.current.length) {
        ctx.font = '700 10px Manrope, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#f4e3b0';
        ctx.fillText(topRef.current.map((n, i) => `${['🥇', '🥈', '🥉'][i]} ${n}`).join('   '), 1360, 613, 336);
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
          drawTag(ctx, `${o.state === 'study' ? '📖 ' : o.state === 'rest' ? '💤 ' : ''}${o.name}`, o.x, o.y, ring || '#fff');
        } });
      }
      people.push({ y: me.y, draw: () => {
        drawStudent(ctx, look, me.dir, me.walk, me.moving, me.x, me.y, '#7cb7ff');
        drawTag(ctx, `${me.resting ? '💤 ' : ''}${L('Сен', 'Ты')}`, me.x, me.y, '#bcd7ff');
      } });
      people.sort((a, b) => a.y - b.y).forEach((q) => q.draw());

      // HUD through refs, a few times a second (no React re-render per frame).
      if (now - hudAt > 200) {
        hudAt = now;
        const pct = (me.energy / ENERGY_MAX) * 100;
        if (hud.energy.current) { hud.energy.current.style.width = `${pct}%`; hud.energy.current.dataset.low = String(me.energy < ENERGY_LOW); }
        if (hud.energyNum.current) hud.energyNum.current.textContent = String(Math.round(me.energy));
        if (hud.room.current) hud.room.current.textContent = roomName(me.room, lang);
        if (hud.online.current) hud.online.current.textContent = String(p.others.current.size + 1);
        if (hud.hint.current) {
          hud.hint.current.textContent = spot ? HINT[spot.kind][lang === 'ru' ? 1 : 0] : '';
          hud.hint.current.dataset.on = String(!!spot);
        }
      }
      if (mini && now - miniAt > 400) {
        miniAt = now;
        const k = 150 / WORLD.w;
        mini.setTransform(1, 0, 0, 1, 0, 0); mini.clearRect(0, 0, 150, 94);
        mini.fillStyle = 'rgba(30,40,70,0.9)'; mini.fillRect(0, 0, 150, 94);
        mini.fillStyle = 'rgba(201,162,74,0.35)';
        for (const r of ROOMS) mini.fillRect(r.x * k, r.y * k, r.w * k, r.h * k);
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
    if (panel?.kind !== 'board') return;
    const pull = () => setOnlineList([...presence.others.current.values()]);
    pull();
    const id = window.setInterval(pull, 3000);
    return () => window.clearInterval(id);
  }, [panel?.kind]);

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
          <canvas ref={miniRef} width={150} height={94} className="sch-mini" aria-hidden />
          <button ref={hud.hint} className="sch-act" data-on="false" onClick={act} />
          <p className="sch-help">{L('WASD / көрсеткілер — жүру · E — әрекет', 'WASD / стрелки — ходить · E — действие')}</p>
        </>
      )}
      <div className="sch-intro" aria-hidden><b>SQUAD ACADEMY</b><span>{L('Ақылдылар мектебі', 'Школа умных')}</span></div>
      {toast && <div className="sch-toast" role="status">{toast}</div>}

      {!save.look && <LookPicker lang={lang} onPick={pickLook} />}
      {panel?.kind === 'study' && <StudyPicker lang={lang} open={panel.spot?.open || 'pick'} tired={meRef.current.energy < ENERGY_LOW} onStart={startStudy} onClose={() => setPanel(null)} />}
      {panel?.kind === 'eat' && <Canteen lang={lang} balance={balance} busy={buying} onBuy={buy} onClose={() => setPanel(null)} />}
      {panel?.kind === 'board' && <Leaderboard lang={lang} others={onlineList} todayMin={save.todayMin} onClose={() => setPanel(null)} />}
      {panel?.kind === 'lab' && <LabSoon lang={lang} onClose={() => setPanel(null)} />}
    </div>
  );
}
