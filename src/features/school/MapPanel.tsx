import React, { useEffect, useRef } from 'react';
import { PARK_Y, ROOMS, SPOTS, WORLD, roomName } from './map';
import type { Other } from './presence';

/**
 * The big school map: the painted world scaled to the screen, every room and park place signed,
 * you as a pulsing dot and the other students as small dots. Opened by tapping the minimap.
 */
export function MapPanel({ lang, world, me, others, onClose }: {
  lang: 'kk' | 'ru'; world: HTMLCanvasElement; me: { x: number; y: number }; others: Other[]; onClose: () => void;
}) {
  const cv = useRef<HTMLCanvasElement>(null);
  const L = (kk: string, ru: string) => (lang === 'ru' ? ru : kk);

  useEffect(() => {
    const canvas = cv.current!, c = canvas.getContext('2d')!;
    let raf = 0;
    const draw = (now: number) => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const W = canvas.clientWidth, H = canvas.clientHeight;
      if (canvas.width !== Math.round(W * dpr)) { canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); }
      const k = Math.min(W / WORLD.w, H / WORLD.h);
      const ox = (W - WORLD.w * k) / 2, oy = (H - WORLD.h * k) / 2;
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.clearRect(0, 0, W, H);
      c.imageSmoothingEnabled = true;
      c.drawImage(world, ox, oy, WORLD.w * k, WORLD.h * k);
      c.fillStyle = 'rgba(5,8,20,0.35)'; c.fillRect(ox, oy, WORLD.w * k, WORLD.h * k);
      const X = (x: number) => ox + x * k, Y = (y: number) => oy + y * k;
      const label = (text: string, x: number, y: number, size: number, bg: string, fg = '#fff', maxW = Infinity) => {
        c.font = `800 ${size}px Manrope, sans-serif`;
        // Shrink the text to fit a narrow room.
        const raw = c.measureText(text).width + size;
        if (raw > maxW) { size = Math.max(8, Math.floor((size * maxW) / raw)); c.font = `800 ${size}px Manrope, sans-serif`; }
        c.textAlign = 'center'; c.textBaseline = 'middle';
        const w = c.measureText(text).width + size;
        c.fillStyle = bg; c.beginPath(); c.roundRect(x - w / 2, y - size * 0.85, w, size * 1.7, size * 0.85); c.fill();
        c.fillStyle = fg; c.fillText(text, x, y + 0.5);
      };
      const small = Math.max(10, Math.min(15, W / 60));
      const SHORT: Record<string, [string, string]> = { history: ['📜 Тарих', '📜 История'], math: ['➗ Математика', '➗ Математика'], physics: ['⚛️ Физика', '⚛️ Физика'] };
      const signed = new Set(SPOTS.filter((s) => s.sign).map((s) => s.room));
      for (const r of ROOMS) {
        if (signed.has(r.id)) continue; // the lab has its own sign
        const name = SHORT[r.id] ? SHORT[r.id][lang === 'ru' ? 1 : 0] : roomName(r.id, lang);
        label(name, X(r.x + r.w / 2), Y(r.y + r.h / 2), small, 'rgba(11,18,38,0.82)', '#fff', r.w * k - 4);
      }
      label(L('🏫 Мектеп ауласы', '🏫 Школьный двор'), X(1360), Y(1820), small, 'rgba(47,90,66,0.9)');
      label(L('🌳 Саябақ', '🌳 Парк'), X(1360), Y(PARK_Y + 330), small + 1, 'rgba(47,90,66,0.9)');
      for (const s of SPOTS) if (s.sign) label(`${s.sign.icon} ${lang === 'ru' ? s.sign.ru : s.sign.kk}`, X(s.sign.x), Y((s.zone ? s.zone.y + s.zone.h / 2 : s.y)), small + 1, 'rgba(255,210,74,0.95)', '#1a1406');
      // Others, then you on top.
      c.fillStyle = '#5ee38f';
      for (const o of others) { c.beginPath(); c.arc(X(o.x), Y(o.y), 3.5, 0, Math.PI * 2); c.fill(); }
      const pulse = 6 + Math.sin(now / 200) * 2;
      c.fillStyle = 'rgba(124,183,255,0.35)'; c.beginPath(); c.arc(X(me.x), Y(me.y), pulse + 6, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#7cb7ff'; c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.arc(X(me.x), Y(me.y), 6, 0, Math.PI * 2); c.fill(); c.stroke();
      label(L('Сен', 'Ты'), X(me.x), Y(me.y) - 18, 11, '#7cb7ff', '#0b1226');
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [lang, world, me, others]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="sch-veil" onClick={onClose}>
      <div className="sch-map" onClick={(e) => e.stopPropagation()}>
        <div className="sch-map__bar">
          <b>🗺 {L('Мектеп картасы', 'Карта школы')}</b>
          <span><i style={{ background: '#7cb7ff' }} /> {L('сен', 'ты')} <i style={{ background: '#5ee38f' }} /> {L('басқалар', 'другие')}</span>
          <button className="sch-map__x" onClick={onClose} aria-label={L('Жабу', 'Закрыть')}>×</button>
        </div>
        <canvas ref={cv} className="sch-map__cv" />
      </div>
    </div>
  );
}
