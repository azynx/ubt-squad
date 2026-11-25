import React, { useEffect, useRef, useState } from 'react';
import { drawStudent, type Look } from '../sprites';
import { sfx, tone } from './sound';
import './games.css';

/**
 * SQUAD Run: an endless three-lane runner through a night street. Swipe or use the arrows:
 * left/right change lane, up jumps over low hurdles, down slides under bars, and every so often
 * a gate asks a quick sum: run into the lane with the right answer.
 */

type Kind = 'low' | 'high' | 'wall' | 'book' | 'gate';
interface Obj { kind: Kind; lane: number; z: number; label?: string; ok?: boolean; done?: boolean }
interface Q { text: string; answers: number[]; right: number }

const F = 6;            // camera focal length in world units
const PLAYER_Z = 2;     // the runner's distance from the camera
const FAR = 70;         // spawn distance
const BEST_KEY = 'squad-run-best';

function question(): Q {
  const r = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1));
  const kind = r(0, 2);
  let text: string, ans: number;
  if (kind === 0) { const a = r(3, 9), b = r(3, 9); text = `${a} × ${b}`; ans = a * b; }
  else if (kind === 1) { const a = r(14, 69), b = r(11, 39); text = `${a} + ${b}`; ans = a + b; }
  else { const a = r(40, 99), b = r(11, 39); text = `${a} − ${b}`; ans = a - b; }
  const wrong = new Set<number>();
  while (wrong.size < 2) { const d = [1, 2, 10, -1, -2, -10][r(0, 5)]; if (ans + d > 0) wrong.add(ans + d); }
  const answers = [ans, ...wrong].sort(() => Math.random() - 0.5);
  return { text, answers, right: answers.indexOf(ans) };
}

export function RunnerGame({ lang, look, onClose }: { lang: 'kk' | 'ru'; look: Look; onClose: () => void }) {
  const L = (kk: string, ru: string) => (lang === 'ru' ? ru : kk);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [phase, setPhase] = useState<'ready' | 'run' | 'over'>('ready');
  const [result, setResult] = useState({ score: 0, books: 0, gates: 0, best: 0 });
  const [best] = useState(() => Number(localStorage.getItem(BEST_KEY) || 0));
  const hud = useRef<HTMLDivElement>(null);
  const qRef = useRef<HTMLDivElement>(null);
  const input = useRef<(a: 'left' | 'right' | 'up' | 'down') => void>(() => {});

  useEffect(() => {
    if (phase !== 'run') return;
    const cv = canvas.current!;
    const c = cv.getContext('2d')!;
    let W = 0, H = 0, dpr = 1, horizon = 0, laneW = 0;
    let skyline: HTMLCanvasElement | null = null;
    const resize = () => {
      const r = cv.getBoundingClientRect();
      dpr = Math.min(2, window.devicePixelRatio || 1); W = r.width; H = r.height;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      horizon = H * 0.34; laneW = Math.min(W * 0.3, 190);
      skyline = document.createElement('canvas'); skyline.width = Math.round(W * 2); skyline.height = Math.round(horizon);
      const s = skyline.getContext('2d')!;
      let x = 0;
      while (x < skyline.width) {
        const w = 30 + Math.random() * 60, h = horizon * (0.25 + Math.random() * 0.6);
        s.fillStyle = ['#151a3a', '#1b2150', '#121634'][Math.floor(Math.random() * 3)]; s.fillRect(x, horizon - h, w, h);
        for (let wy = horizon - h + 8; wy < horizon - 6; wy += 10) for (let wx = x + 5; wx < x + w - 6; wx += 9)
          if (Math.random() < 0.35) { s.fillStyle = Math.random() < 0.8 ? '#ffd98a' : '#8ad8ff'; s.fillRect(wx, wy, 4, 5); }
        x += w + 2;
      }
    };
    resize();
    const ro = new ResizeObserver(resize); ro.observe(cv);

    const st = { lane: 0, x: 0, jump: 0, slide: 0, speed: 14, dist: 0, books: 0, gates: 0, hearts: 3, hurt: 0, t: 0, nextSpawn: 1, nextGate: 14, walk: 0 };
    const objs: Obj[] = [];
    let q: Q | null = null;

    input.current = (a) => {
      if (a === 'left') st.lane = Math.max(-1, st.lane - 1);
      if (a === 'right') st.lane = Math.min(1, st.lane + 1);
      if (a === 'up' && st.jump <= 0 && st.slide <= 0) { st.jump = 0.62; sfx.jump(); }
      if (a === 'down' && st.jump <= 0) { st.slide = 0.62; sfx.slide(); }
      if (a === 'left' || a === 'right') tone(600, { dur: 0.04, vol: 0.06, type: 'triangle' });
    };

    const spawn = () => {
      const roll = Math.random();
      if (roll < 0.28) {
        const lanes = [-1, 0, 1].sort(() => Math.random() - 0.5).slice(0, Math.random() < 0.5 ? 1 : 2);
        for (const lane of lanes) objs.push({ kind: 'wall', lane, z: FAR });
      } else if (roll < 0.5) objs.push({ kind: 'low', lane: [-1, 0, 1][Math.floor(Math.random() * 3)], z: FAR });
      else if (roll < 0.68) objs.push({ kind: 'high', lane: [-1, 0, 1][Math.floor(Math.random() * 3)], z: FAR });
      // Books come in short lines, in a lane that is free at that distance.
      const lane = [-1, 0, 1][Math.floor(Math.random() * 3)];
      if (!objs.some((o) => o.z >= FAR - 1 && o.lane === lane && o.kind !== 'book')) for (let k = 0; k < 5; k++) objs.push({ kind: 'book', lane, z: FAR + 4 + k * 2.2 });
    };

    const project = (lane: number, z: number) => {
      const s = F / (z + F);
      return { x: W / 2 + lane * laneW * s, y: horizon + (H - horizon) * s, s };
    };

    let raf = 0, last = performance.now(), dead = false;
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      st.t += dt; st.speed = Math.min(32, 14 + st.t * 0.045);
      const dz = st.speed * dt;
      st.dist += dz; st.walk += dt * 14;
      st.x += (st.lane - st.x) * Math.min(1, dt * 14);
      if (st.jump > 0) st.jump -= dt;
      if (st.slide > 0) st.slide -= dt;
      if (st.hurt > 0) st.hurt -= dt;
      st.nextSpawn -= dt;
      if (st.nextSpawn <= 0) { spawn(); st.nextSpawn = Math.max(0.45, 1.25 - st.t * 0.006) + Math.random() * 0.4; }
      st.nextGate -= dt;
      if (st.nextGate <= 0 && !q) {
        q = question();
        [-1, 0, 1].forEach((lane, i) => objs.push({ kind: 'gate', lane, z: FAR + 10, label: String(q!.answers[i]), ok: i === q!.right }));
        st.nextGate = 18 + Math.random() * 8;
        if (qRef.current) { qRef.current.textContent = `${q.text} = ?`; qRef.current.dataset.on = 'true'; }
        tone(880, { dur: 0.1, vol: 0.12, type: 'triangle' }); tone(1175, { at: 0.1, dur: 0.15, vol: 0.12, type: 'triangle' });
      }
      const air = st.jump > 0.08 && st.jump < 0.56;
      const low = st.slide > 0.05;
      for (const o of objs) {
        o.z -= dz;
        // Ran between two answers: the gate is gone, the next question comes later.
        if (o.kind === 'gate' && !o.done && o.z < PLAYER_Z - 0.6) {
          objs.forEach((g) => { if (g.kind === 'gate') g.done = true; });
          q = null; if (qRef.current) qRef.current.dataset.on = 'false';
          continue;
        }
        if (o.done || Math.abs(o.z - PLAYER_Z) > 0.6) continue;
        const inLane = Math.abs(st.x - o.lane) < 0.45;
        if (o.kind === 'gate') {
          if (!inLane) continue;
          o.done = true;
          objs.forEach((g) => { if (g.kind === 'gate') g.done = true; });
          if (o.ok) { st.gates++; sfx.good(); } else { st.hearts--; st.hurt = 1.2; sfx.bad(); }
          q = null; if (qRef.current) qRef.current.dataset.on = 'false';
          continue;
        }
        if (!inLane) continue;
        if (o.kind === 'book') { o.done = true; st.books++; sfx.coin(); continue; }
        if (st.hurt > 0) continue;
        const clear = (o.kind === 'low' && air) || (o.kind === 'high' && low);
        if (!clear) { o.done = true; st.hearts--; st.hurt = 1.4; sfx.hit(); }
      }
      for (let i = objs.length - 1; i >= 0; i--) if (objs[i].z < -1) objs.splice(i, 1);
      if (st.hearts <= 0 && !dead) {
        dead = true;
        const score = Math.round(st.dist) + st.books * 10 + st.gates * 100;
        const b = Math.max(score, Number(localStorage.getItem(BEST_KEY) || 0));
        try { localStorage.setItem(BEST_KEY, String(b)); } catch { /* not saved */ }
        setResult({ score, books: st.books, gates: st.gates, best: b });
        window.setTimeout(() => setPhase('over'), 500);
      }

      // --- draw ---
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      const sky = c.createLinearGradient(0, 0, 0, horizon);
      sky.addColorStop(0, '#0a0d2a'); sky.addColorStop(1, '#3a1d5c');
      c.fillStyle = sky; c.fillRect(0, 0, W, horizon);
      c.fillStyle = '#fff';
      for (let i = 0; i < 40; i++) { c.globalAlpha = 0.3 + ((i * 37) % 10) / 14; c.fillRect((i * 97) % W, (i * 53) % (horizon * 0.6), 1.5, 1.5); }
      c.globalAlpha = 1;
      if (skyline) { const off = (st.dist * 2) % (skyline.width / 2); c.drawImage(skyline, -off, 0, skyline.width, horizon); }
      // Ground and road.
      c.fillStyle = '#10142c'; c.fillRect(0, horizon, W, H - horizon);
      const a = project(-1.6, FAR), b = project(1.6, FAR), d = project(1.6, -0.9), e = project(-1.6, -0.9);
      c.fillStyle = '#262a45'; c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.lineTo(d.x, d.y); c.lineTo(e.x, e.y); c.fill();
      // Neon edges and dashed lanes that slide toward you.
      for (const edge of [-1.6, 1.6]) {
        const p1 = project(edge, FAR), p2 = project(edge, -0.9);
        c.strokeStyle = edge < 0 ? '#ff4fd8' : '#4fe3ff'; c.lineWidth = 3; c.shadowBlur = 12; c.shadowColor = c.strokeStyle;
        c.beginPath(); c.moveTo(p1.x, p1.y); c.lineTo(p2.x, p2.y); c.stroke();
      }
      c.shadowBlur = 0;
      const phase0 = st.dist % 4;
      c.fillStyle = 'rgba(255,255,255,0.35)';
      for (const lx of [-0.5, 0.5]) for (let z = 4 - phase0; z < FAR; z += 4) {
        const p1 = project(lx, z), p2 = project(lx, z + 1.6);
        const w = Math.max(1, 4 * p1.s);
        c.beginPath(); c.moveTo(p1.x - w, p1.y); c.lineTo(p1.x + w, p1.y); c.lineTo(p2.x + w * 0.6, p2.y); c.lineTo(p2.x - w * 0.6, p2.y); c.fill();
      }
      // Street lamps on both sides.
      for (let z = 10 - (st.dist % 10); z < FAR; z += 10) for (const side of [-2.1, 2.1]) {
        const p = project(side, z), top = p.y - 260 * p.s;
        c.fillStyle = '#3b4166'; c.fillRect(p.x - 2 * p.s, top, 4 * p.s + 1, p.y - top);
        c.fillStyle = '#ffe9a8'; c.shadowBlur = 20 * p.s; c.shadowColor = '#ffd27a';
        c.beginPath(); c.arc(p.x, top, 9 * p.s + 1, 0, Math.PI * 2); c.fill(); c.shadowBlur = 0;
      }
      // Objects, far to near.
      const sorted = [...objs].filter((o) => o.z > -1 && !(o.done && o.kind === 'book')).sort((p, r) => r.z - p.z);
      for (const o of sorted) {
        const p = project(o.lane, o.z), s = p.s, w = laneW * s * 0.82;
        if (o.kind === 'book') {
          const bob = Math.sin(st.t * 6 + o.z) * 6 * s;
          c.fillStyle = '#ffd24a'; c.fillRect(p.x - 14 * s, p.y - 60 * s + bob, 28 * s, 34 * s);
          c.fillStyle = '#c0392b'; c.fillRect(p.x - 14 * s, p.y - 60 * s + bob, 6 * s, 34 * s);
          c.fillStyle = '#fff'; c.fillRect(p.x - 4 * s, p.y - 52 * s + bob, 12 * s, 3 * s);
        } else if (o.kind === 'low') {
          c.fillStyle = '#ff9f43'; c.fillRect(p.x - w / 2, p.y - 46 * s, w, 14 * s);
          c.fillStyle = '#fff'; for (let k = 0; k < 4; k++) c.fillRect(p.x - w / 2 + (k * w) / 4, p.y - 46 * s, w / 8, 14 * s);
          c.fillStyle = '#555'; c.fillRect(p.x - w / 2, p.y - 32 * s, 5 * s, 32 * s); c.fillRect(p.x + w / 2 - 5 * s, p.y - 32 * s, 5 * s, 32 * s);
        } else if (o.kind === 'high') {
          c.fillStyle = '#4fe3ff'; c.shadowBlur = 14 * s; c.shadowColor = '#4fe3ff';
          c.fillRect(p.x - w / 2, p.y - 150 * s, w, 16 * s); c.shadowBlur = 0;
          c.fillStyle = '#3b4166'; c.fillRect(p.x - w / 2, p.y - 150 * s, 6 * s, 150 * s); c.fillRect(p.x + w / 2 - 6 * s, p.y - 150 * s, 6 * s, 150 * s);
        } else if (o.kind === 'wall') {
          const h = 190 * s;
          c.fillStyle = '#6c3ad8'; c.fillRect(p.x - w / 2, p.y - h, w, h);
          c.fillStyle = '#8f63ff'; c.fillRect(p.x - w / 2, p.y - h, w, 10 * s);
          c.fillStyle = '#ffd24a'; c.fillRect(p.x - w / 2 + 8 * s, p.y - h + 30 * s, w - 16 * s, 26 * s);
          c.fillStyle = '#1a1030'; c.font = `900 ${Math.max(8, 15 * s)}px Manrope, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
          c.fillText('SQUAD', p.x, p.y - h + 43 * s);
        } else if (o.kind === 'gate' && !o.done) {
          const h = 120 * s;
          c.fillStyle = 'rgba(20,24,60,0.85)'; c.strokeStyle = '#ffd24a'; c.lineWidth = 3 * s;
          c.fillRect(p.x - w / 2, p.y - h - 60 * s, w, h); c.strokeRect(p.x - w / 2, p.y - h - 60 * s, w, h);
          c.fillStyle = '#fff'; c.font = `900 ${Math.max(10, 46 * s)}px Manrope, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
          c.fillText(o.label || '', p.x, p.y - h / 2 - 60 * s);
        }
      }
      // The runner: your own school character, seen from behind.
      const pp = project(st.x, PLAYER_Z);
      const lift = st.jump > 0 ? Math.sin(((0.62 - st.jump) / 0.62) * Math.PI) * 90 : 0;
      c.fillStyle = 'rgba(0,0,0,0.35)'; c.beginPath(); c.ellipse(pp.x, pp.y, 26, 8, 0, 0, Math.PI * 2); c.fill();
      if (!(st.hurt > 0 && Math.floor(st.t * 12) % 2)) {
        c.save(); c.translate(pp.x, pp.y - lift);
        const k = 2.6 * pp.s * 1.3;
        c.scale(k, st.slide > 0 ? k * 0.55 : k);
        c.imageSmoothingEnabled = false;
        drawStudent(c, look, 'up', st.walk, true, 0, 0);
        c.restore();
      }
      if (hud.current) hud.current.textContent = `❤️ ${'●'.repeat(Math.max(0, st.hearts))}${'○'.repeat(Math.max(0, 3 - st.hearts))}   📚 ${st.books}   ⭐ ${Math.round(st.dist) + st.books * 10 + st.gates * 100}`;
      if (!dead || st.hurt > 0) raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    const key = (e: KeyboardEvent) => {
      const m: Record<string, 'left' | 'right' | 'up' | 'down'> = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowUp: 'up', KeyW: 'up', Space: 'up', ArrowDown: 'down', KeyS: 'down' };
      const a = m[e.code];
      if (a) { e.preventDefault(); e.stopPropagation(); input.current(a); }
    };
    let sx = 0, sy = 0, sid = -1;
    const pd = (e: PointerEvent) => { sid = e.pointerId; sx = e.clientX; sy = e.clientY; };
    const pu = (e: PointerEvent) => {
      if (e.pointerId !== sid) return; sid = -1;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
      input.current(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy < 0 ? 'up' : 'down');
    };
    window.addEventListener('keydown', key, true);
    cv.addEventListener('pointerdown', pd); cv.addEventListener('pointerup', pu);
    return () => {
      cancelAnimationFrame(raf); ro.disconnect();
      window.removeEventListener('keydown', key, true);
      cv.removeEventListener('pointerdown', pd); cv.removeEventListener('pointerup', pu);
    };
  }, [phase]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="gm-root" role="dialog" aria-label="SQUAD Run">
      <div className="gm-bar">
        <h2>🏃 SQUAD Run</h2>
        <button className="gm-x" onClick={onClose} aria-label={L('Жабу', 'Закрыть')}>×</button>
      </div>
      <div className="gm-stage">
        <canvas ref={canvas} />
        {phase === 'run' && (
          <>
            <div className="gm-hud"><span className="gm-pill" ref={hud} /></div>
            <div className="gm-runq" ref={qRef} data-on="false" />
          </>
        )}
        {phase === 'ready' && (
          <div className="gm-center">
            <div className="gm-card">
              <h3>🏃 SQUAD Run</h3>
              <p>{L('Түнгі көшемен жүгір! Солға-оңға — жолақ ауыстыру, жоғары — секіру, төмен — сырғу. Қақпада мысал шығады: дұрыс жауабы бар жолаққа жүгіріп кір.',
                'Беги по ночной улице! Влево-вправо — сменить полосу, вверх — прыжок, вниз — подкат. На воротах будет пример: забеги в полосу с правильным ответом.')}</p>
              <p className="gm-tip">{L('Телефонда — саусақпен сырғыт. Компьютерде — көрсеткілер.', 'На телефоне — свайпы. На компьютере — стрелки.')} {best ? `· ${L('Рекорд', 'Рекорд')}: ${best}` : ''}</p>
              <button className="gm-btn" onClick={() => setPhase('run')}>{L('Жүгіру!', 'Бежать!')}</button>
            </div>
          </div>
        )}
        {phase === 'over' && (
          <div className="gm-center">
            <div className="gm-card">
              <h3>{result.score >= result.best ? L('Жаңа рекорд! 🏆', 'Новый рекорд! 🏆') : L('Жарыс бітті', 'Забег окончен')}</h3>
              <div className="gm-big">{result.score}</div>
              <p>📚 {result.books} · ✅ {L('дұрыс қақпа', 'верных ворот')}: {result.gates} · {L('Рекорд', 'Рекорд')}: {result.best}</p>
              <div className="gm-row">
                <button className="gm-btn" onClick={() => { setPhase('ready'); window.setTimeout(() => setPhase('run'), 0); }}>{L('Тағы бір рет', 'Ещё раз')}</button>
                <button className="gm-btn gm-btn--ghost" onClick={onClose}>{L('Мектепке', 'В школу')}</button>
              </div>
            </div>
          </div>
        )}
        {phase === 'run' && (
          <div className="gm-pad">
            {(['left', 'up', 'down', 'right'] as const).map((a) => (
              <button key={a} onPointerDown={(e) => { e.preventDefault(); input.current(a); }} aria-label={a}>{{ left: '←', up: '↑', down: '↓', right: '→' }[a]}</button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
