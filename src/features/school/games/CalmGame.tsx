import React, { useEffect, useRef, useState } from 'react';
import { audio, noise, out, sfx, tone } from './sound';
import './games.css';

/**
 * The calm corner: a pop-it you can flip, a fidget spinner, bubble wrap and a breathing circle.
 * Nothing to win here, just pleasant sounds and something for the hands before or after studying.
 */

type Tab = 'popit' | 'spinner' | 'wrap' | 'breath';
const ROWS = ['#ff5f7a', '#ff9f43', '#ffd24a', '#7dff8a', '#4fe3ff', '#a78bff'];

function PopIt({ lang }: { lang: 'kk' | 'ru' }) {
  const [popped, setPopped] = useState<boolean[]>(() => Array(36).fill(false));
  const [side, setSide] = useState(0);
  const [flipping, setFlipping] = useState(false);
  const [total, setTotal] = useState(0);
  // A ref mirrors the state so several fingers popping at once never overwrite each other.
  const cur = useRef(popped);
  const pop = (i: number) => {
    if (cur.current[i] || flipping) return;
    sfx.pop((i % 6) / 5);
    if (navigator.vibrate) navigator.vibrate(8);
    const next = cur.current.slice(); next[i] = true; cur.current = next; setPopped(next); setTotal((t) => t + 1);
    if (next.every(Boolean)) {
      // Everything popped: flip the pop-it over, like the real toy, and start again.
      setFlipping(true);
      window.setTimeout(() => { [0, 1, 2, 3, 4, 5].forEach((k) => tone(523 * 2 ** (k / 6), { at: k * 0.05, dur: 0.12, vol: 0.12, type: 'triangle' })); }, 150);
      window.setTimeout(() => { cur.current = Array(36).fill(false); setPopped(cur.current); setSide((s) => 1 - s); setFlipping(false); }, 650);
    }
  };
  return (
    <div className="calm-center">
      <div className={`calm-popit${flipping ? ' is-flip' : ''}`} data-side={side}>
        {popped.map((p, i) => (
          <button key={i} className="calm-bubble" data-p={p} style={{ ['--c' as any]: ROWS[Math.floor(i / 6)] }}
            onPointerDown={(e) => { e.preventDefault(); pop(i); }} aria-label={`pop ${i + 1}`} />
        ))}
      </div>
      <p className="calm-note">{lang === 'ru' ? `Нажато: ${total}. Лопни все — и поп-ит перевернётся.` : `Басылды: ${total}. Бәрін бассаң — поп-ит аударылады.`}</p>
    </div>
  );
}

function Spinner({ lang }: { lang: 'kk' | 'ru' }) {
  const cv = useRef<HTMLCanvasElement>(null);
  const rpmRef = useRef<HTMLSpanElement>(null);
  const [best, setBest] = useState(0);
  useEffect(() => {
    const canvas = cv.current!, c = canvas.getContext('2d')!;
    const ac = audio(), dest = out();
    let osc: OscillatorNode | null = null, gain: GainNode | null = null;
    if (ac && dest) {
      osc = ac.createOscillator(); osc.type = 'triangle'; gain = ac.createGain(); gain.gain.value = 0;
      const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900;
      osc.connect(f); f.connect(gain); gain.connect(dest); osc.start();
    }
    let angle = 0, vel = 0, drag: { id: number; a: number; t: number } | null = null, raf = 0, last = performance.now(), top = 0;
    const size = () => Math.min(canvas.clientWidth, canvas.clientHeight);
    const center = () => { const r = canvas.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
    const at = (e: PointerEvent) => { const [cx, cy] = center(); return Math.atan2(e.clientY - cy, e.clientX - cx); };
    const pd = (e: PointerEvent) => { drag = { id: e.pointerId, a: at(e), t: performance.now() }; canvas.setPointerCapture(e.pointerId); };
    const pm = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      const a = at(e), now = performance.now();
      let d = a - drag.a; if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2;
      angle += d; vel = vel * 0.5 + (d / Math.max(0.008, (now - drag.t) / 1000)) * 0.5;
      drag.a = a; drag.t = now;
    };
    const pu = () => { drag = null; };
    canvas.addEventListener('pointerdown', pd); canvas.addEventListener('pointermove', pm);
    canvas.addEventListener('pointerup', pu); canvas.addEventListener('pointercancel', pu);
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (!drag) { angle += vel * dt; vel *= Math.exp(-dt * 0.35); if (Math.abs(vel) < 0.05) vel = 0; }
      const rpm = Math.round(Math.abs(vel) * 60 / (Math.PI * 2));
      if (rpm > top) { top = rpm; setBest(rpm); }
      if (rpmRef.current) rpmRef.current.textContent = String(rpm);
      if (osc && gain && ac) { osc.frequency.setTargetAtTime(30 + Math.abs(vel) * 6, ac.currentTime, 0.05); gain.gain.setTargetAtTime(Math.min(0.09, Math.abs(vel) / 400), ac.currentTime, 0.05); }
      const dpr = Math.min(2, window.devicePixelRatio || 1), W = canvas.clientWidth, H = canvas.clientHeight;
      if (canvas.width !== Math.round(W * dpr)) { canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); }
      c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
      const R = size() * 0.36;
      c.save(); c.translate(W / 2, H / 2); c.rotate(angle);
      // Motion blur: faint copies behind when it spins fast.
      const blur = Math.min(6, Math.abs(vel) / 8);
      for (let k = blur; k >= 0; k--) {
        c.save(); c.rotate(-k * 0.06 * Math.sign(vel)); c.globalAlpha = k ? 0.12 : 1;
        for (let i = 0; i < 3; i++) {
          const a = (i * Math.PI * 2) / 3;
          const g = c.createLinearGradient(0, 0, Math.cos(a) * R, Math.sin(a) * R);
          g.addColorStop(0, '#6be2ff'); g.addColorStop(1, ['#ff5f7a', '#ffd24a', '#a78bff'][i]);
          c.fillStyle = g; c.beginPath(); c.arc(Math.cos(a) * R * 0.62, Math.sin(a) * R * 0.62, R * 0.36, 0, Math.PI * 2); c.fill();
          c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, R * 0.4, a - 0.5, a + 0.5); c.fill();
          c.fillStyle = '#1b1d33'; c.beginPath(); c.arc(Math.cos(a) * R * 0.62, Math.sin(a) * R * 0.62, R * 0.2, 0, Math.PI * 2); c.fill();
          c.fillStyle = '#c9ced8'; c.beginPath(); c.arc(Math.cos(a) * R * 0.62, Math.sin(a) * R * 0.62, R * 0.12, 0, Math.PI * 2); c.fill();
        }
        c.restore();
      }
      c.globalAlpha = 1;
      c.fillStyle = '#e8ecf4'; c.beginPath(); c.arc(0, 0, R * 0.22, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#ffd24a'; c.beginPath(); c.arc(0, 0, R * 0.12, 0, Math.PI * 2); c.fill();
      c.restore();
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      canvas.removeEventListener('pointerdown', pd); canvas.removeEventListener('pointermove', pm);
      canvas.removeEventListener('pointerup', pu); canvas.removeEventListener('pointercancel', pu);
      if (gain && ac) gain.gain.setTargetAtTime(0, ac.currentTime, 0.02);
      window.setTimeout(() => { try { osc?.stop(); } catch { /* already stopped */ } }, 200);
    };
  }, []);
  return (
    <div className="calm-center">
      <canvas ref={cv} className="calm-spin" />
      <p className="calm-note"><b><span ref={rpmRef}>0</span> RPM</b> · {lang === 'ru' ? 'рекорд' : 'рекорд'}: {best} · {lang === 'ru' ? 'Крути пальцем!' : 'Саусақпен айналдыр!'}</p>
    </div>
  );
}

function Wrap({ lang }: { lang: 'kk' | 'ru' }) {
  const [sheet, setSheet] = useState(0);
  const [popped, setPopped] = useState<Set<number>>(() => new Set());
  const n = 80;
  const pop = (i: number) => {
    if (popped.has(i)) return;
    noise({ dur: 0.05 + Math.random() * 0.04, vol: 0.35, freq: 900 + Math.random() * 1800, type: 'bandpass' });
    tone(200 + Math.random() * 120, { to: 60, dur: 0.05, vol: 0.15 });
    if (navigator.vibrate) navigator.vibrate(6);
    setPopped((p) => new Set(p).add(i));
  };
  return (
    <div className="calm-center">
      <div className="calm-wrap" key={sheet}>
        {Array.from({ length: n }, (_, i) => (
          <button key={i} className="calm-wb" data-p={popped.has(i)} onPointerDown={(e) => { e.preventDefault(); pop(i); }}
            onPointerEnter={(e) => { if (e.buttons) pop(i); }} aria-label={`bubble ${i + 1}`} />
        ))}
      </div>
      <p className="calm-note">{popped.size}/{n} · <button className="gm-btn gm-btn--ghost" onClick={() => { setPopped(new Set()); setSheet((s) => s + 1); sfx.click(); }}>{lang === 'ru' ? 'Новый лист' : 'Жаңа парақ'}</button></p>
    </div>
  );
}

const BREATH: [number, string, string][] = [[4, 'Дем ал', 'Вдох'], [4, 'Ұста', 'Задержи'], [4, 'Дем шығар', 'Выдох'], [4, 'Ұста', 'Задержи']];
function Breath({ lang }: { lang: 'kk' | 'ru' }) {
  const [t, setT] = useState(0);
  useEffect(() => { const id = window.setInterval(() => setT((x) => x + 0.1), 100); return () => window.clearInterval(id); }, []);
  const cycle = t % 16, phase = Math.floor(cycle / 4), k = (cycle % 4) / 4;
  const scale = phase === 0 ? 0.55 + 0.45 * k : phase === 1 ? 1 : phase === 2 ? 1 - 0.45 * k : 0.55;
  const prev = useRef(-1);
  useEffect(() => { if (phase !== prev.current) { prev.current = phase; tone([392, 523, 330, 262][phase], { dur: 0.6, vol: 0.06, type: 'sine', attack: 0.15 }); } }, [phase]);
  return (
    <div className="calm-center">
      <div className="calm-breath" style={{ transform: `scale(${scale})` }}><b>{lang === 'ru' ? BREATH[phase][2] : BREATH[phase][1]}</b><span>{4 - Math.floor(cycle % 4)}</span></div>
      <p className="calm-note">{lang === 'ru' ? '«Квадратное дыхание»: 4 секунды на каждый шаг. Пара минут — и волнение перед тестом спадает.' : '«Шаршы тыныс»: әр қадамға 4 секунд. Бірнеше минут — тест алдындағы толқу басылады.'}</p>
    </div>
  );
}

export function CalmGame({ lang, onClose }: { lang: 'kk' | 'ru'; onClose: () => void }) {
  const [tab, setTab] = useState<Tab>('popit');
  const L = (kk: string, ru: string) => (lang === 'ru' ? ru : kk);
  const tabs: [Tab, string, string][] = [['popit', '🫧 Поп-ит', '🫧 Поп-ит'], ['spinner', '🌀 Спиннер', '🌀 Спиннер'], ['wrap', '📦 Пупырка', '📦 Пупырка'], ['breath', '🌬 Тыныс', '🌬 Дыхание']];
  useEffect(() => { audio(); }, []);
  return (
    <div className="gm-root calm-root" role="dialog" aria-label={L('Антистресс', 'Антистресс')}>
      <div className="gm-bar">
        <h2>🌿 {L('Тыныштық бұрышы', 'Уголок спокойствия')}</h2>
        <button className="gm-x" onClick={onClose} aria-label={L('Жабу', 'Закрыть')}>×</button>
      </div>
      <div className="gm-tabs">
        {tabs.map(([id, kk, ru]) => <button key={id} aria-pressed={tab === id} onClick={() => { setTab(id); sfx.click(); }}>{L(kk, ru)}</button>)}
      </div>
      <div className="gm-stage">
        {tab === 'popit' && <PopIt lang={lang} />}
        {tab === 'spinner' && <Spinner lang={lang} />}
        {tab === 'wrap' && <Wrap lang={lang} />}
        {tab === 'breath' && <Breath lang={lang} />}
      </div>
    </div>
  );
}
