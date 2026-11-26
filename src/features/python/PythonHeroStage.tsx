import React, { useEffect, useRef, useState } from 'react';
import { Crown, Flame, Sparkles } from 'lucide-react';
import type { DevRank } from './progress';
import type { PythonLang } from './types';

interface Props {
  language: PythonLang;
  xp: number;
  streak: number;
  completedCount: number;
  totalLessons: number;
  rank: { current: DevRank; next: DevRank | null; progressPct: number };
  pro: boolean;
  onUpgradeClick: () => void;
}

const VIP_LETTERS = ['P', 'Y', 'T', 'H', 'O', 'N'];

export const PythonHeroStage: React.FC<Props> = ({
  language,
  xp,
  streak,
  completedCount,
  totalLessons,
  rank,
  pro,
  onUpgradeClick,
}) => {
  const tr = (kk: string, ru: string) => (language === 'ru' ? ru : kk);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const [orbCount, setOrbCount] = useState(0);

  const mouseRef = useRef<{ x: number; y: number; active: boolean }>({ x: 240, y: 95, active: false });
  const orbRef = useRef<{ x: number; y: number; active: boolean }>({ x: 0, y: 0, active: false });

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = wrapRef.current;
    if (!canvas || !host) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const W = 720;
    const H = 210;
    const NUM = 34;
    const SPACING = 9.5;
    const MAX_R = 13.5;

    const spine = Array.from({ length: NUM }, (_, i) => ({
      x: 260 - i * SPACING,
      y: 105,
      angle: 0,
    }));

    const particles: Array<{ x: number; y: number; vx: number; vy: number; life: number; color: string }> = [];
    let t = 0;
    let raf = 0;
    let visible = true;

    const renderFrame = (animate: boolean) => {
      if (animate) t += 0.055;

      // Target coordinates: dropped golden orb > hovering pointer > figure-8 autonomous slither
      let tx = 360 + Math.cos(t * 0.72) * 235;
      let ty = 105 + Math.sin(t * 1.44) * 56;
      if (orbRef.current.active) {
        tx = orbRef.current.x;
        ty = orbRef.current.y;
      } else if (mouseRef.current.active) {
        tx = mouseRef.current.x;
        ty = mouseRef.current.y;
      }

      if (animate) {
        const head = spine[0];
        const dx = tx - head.x;
        const dy = ty - head.y;
        const dist = Math.hypot(dx, dy);
        head.angle = Math.atan2(dy, dx);
        const speed = orbRef.current.active ? 0.085 : 0.055;
        head.x += dx * speed;
        head.y += dy * speed;

        // Check orb collection
        if (orbRef.current.active && dist < 20) {
          orbRef.current.active = false;
          setOrbCount((c) => c + 1);
          for (let p = 0; p < 14; p++) {
            const ang = (p / 14) * Math.PI * 2;
            particles.push({
              x: tx,
              y: ty,
              vx: Math.cos(ang) * (1.8 + Math.random() * 2.2),
              vy: Math.sin(ang) * (1.8 + Math.random() * 2.2),
              life: 1,
              color: p % 2 === 0 ? '#ffe14d' : '#5ee38f',
            });
          }
        }

        // 1) Distance constraint along spine (Inverse Kinematics)
        for (let i = 1; i < NUM; i++) {
          const leader = spine[i - 1];
          const cur = spine[i];
          const fdx = cur.x - leader.x;
          const fdy = cur.y - leader.y;
          const ang = Math.atan2(fdy, fdx);
          cur.angle = ang;
          cur.x = leader.x + Math.cos(ang) * SPACING;
          cur.y = leader.y + Math.sin(ang) * SPACING;
        }

        // 2) Lateral serpentine sine wave perpendicular to each joint
        for (let i = 2; i < NUM; i++) {
          const amp = Math.min(2.6, i * 0.14);
          const wave = Math.sin(t * 2.3 - i * 0.38) * amp;
          spine[i].x += Math.cos(spine[i].angle + Math.PI / 2) * wave * 0.42;
          spine[i].y += Math.sin(spine[i].angle + Math.PI / 2) * wave * 0.42;
        }
      }

      // Draw canvas
      ctx.clearRect(0, 0, W, H);

      // Subtle tactical grid & glow aura behind snake
      ctx.strokeStyle = 'rgba(94, 227, 143, 0.08)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx < W; gx += 36) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, H);
        ctx.stroke();
      }
      for (let gy = 0; gy < H; gy += 36) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(W, gy);
        ctx.stroke();
      }

      // Dropped golden code orb
      if (orbRef.current.active) {
        const ox = orbRef.current.x;
        const oy = orbRef.current.y;
        const pulse = 13 + Math.sin(t * 4) * 3;
        ctx.fillStyle = 'rgba(255, 225, 77, 0.22)';
        ctx.beginPath();
        ctx.arc(ox, oy, pulse + 6, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#ffe14d';
        ctx.strokeStyle = '#111111';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(ox, oy, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#111111';
        ctx.font = '800 9px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('py', ox, oy + 0.5);
      }

      // Draw forked crimson tongue when moving forward
      const head = spine[0];
      const tongueFlick = animate ? Math.max(0, Math.sin(t * 1.15) - 0.15) : 0.4;
      if (tongueFlick > 0.05) {
        const len = 11 + tongueFlick * 12;
        const bx = head.x + Math.cos(head.angle) * (MAX_R * 0.7);
        const by = head.y + Math.sin(head.angle) * (MAX_R * 0.7);
        const tipX = head.x + Math.cos(head.angle) * (MAX_R + len);
        const tipY = head.y + Math.sin(head.angle) * (MAX_R + len);
        ctx.strokeStyle = '#ff5c6c';
        ctx.lineWidth = 2.2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(tipX, tipY);
        ctx.lineTo(tipX + Math.cos(head.angle - 0.5) * 6, tipY + Math.sin(head.angle - 0.5) * 6);
        ctx.moveTo(tipX, tipY);
        ctx.lineTo(tipX + Math.cos(head.angle + 0.5) * 6, tipY + Math.sin(head.angle + 0.5) * 6);
        ctx.stroke();
      }

      // Draw body segments from tail to head
      for (let i = NUM - 1; i >= 0; i--) {
        const p = spine[i];
        const ratio = i / (NUM - 1);
        let r = MAX_R * Math.sin(ratio * Math.PI * 0.9 + 0.25);
        if (i === 0) r = MAX_R * 1.15;
        if (i === 1) r = MAX_R * 0.88;
        r = Math.max(2.5, r);

        // Royal emerald with gold VIP bands every 5th scale
        const isGoldBand = i > 1 && i % 5 === 0;
        ctx.fillStyle = isGoldBand ? '#ffe14d' : i === 0 ? '#4ade80' : '#22c55e';
        ctx.strokeStyle = '#07140d';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Dorsal specular shine
        if (!isGoldBand && i % 2 === 0 && r > 5) {
          ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
          ctx.beginPath();
          ctx.arc(p.x - r * 0.22, p.y - r * 0.25, r * 0.34, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Golden VIP eyes on head
      const blink = animate && Math.sin(t * 0.52) > 0.96;
      const eyeDist = 6.5;
      [-0.62, 0.62].forEach((offsetAng) => {
        const ex = head.x + Math.cos(head.angle + offsetAng) * eyeDist;
        const ey = head.y + Math.sin(head.angle + offsetAng) * eyeDist;
        ctx.fillStyle = '#ffe14d';
        ctx.beginPath();
        if (blink) {
          ctx.ellipse(ex, ey, 3.8, 0.9, head.angle, 0, Math.PI * 2);
        } else {
          ctx.arc(ex, ey, 3.8, 0, Math.PI * 2);
        }
        ctx.fill();
        if (!blink) {
          ctx.fillStyle = '#111111';
          ctx.beginPath();
          ctx.arc(ex + Math.cos(head.angle) * 1.1, ey + Math.sin(head.angle) * 1.1, 1.8, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      // Sparkle particles on orb eat
      for (let i = particles.length - 1; i >= 0; i--) {
        const pt = particles[i];
        pt.x += pt.vx;
        pt.y += pt.vy;
        pt.life -= 0.04;
        if (pt.life <= 0) {
          particles.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = pt.life;
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      if (animate && visible) {
        raf = requestAnimationFrame(() => renderFrame(true));
      }
    };

    if (reduced) {
      renderFrame(false);
      return;
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !raf) {
        raf = requestAnimationFrame(() => renderFrame(true));
      } else if (!visible && raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    });
    observer.observe(host);
    raf = requestAnimationFrame(() => renderFrame(true));

    return () => {
      observer.disconnect();
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  const toCanvasPoint = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 360, y: 105 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / Math.max(1, rect.width)) * 720,
      y: ((clientY - rect.top) / Math.max(1, rect.height)) * 210,
    };
  };

  return (
    <section className="py-hero-vip" ref={wrapRef}>
      <div className="py-hero-top">
        <div className="py-hero-brand">
          <div className="py-vip-row" aria-label="PYTHON VIP">
            <div className="py-vip-letters">
              {VIP_LETTERS.map((ch, idx) => (
                <span key={ch} className="py-vip-letter" style={{ animationDelay: `${idx * 90}ms` }}>
                  {ch}
                </span>
              ))}
            </div>
            <span className="py-vip-seal">
              <Crown size={13} />
              <span>VIP ACADEMY · 0 → PRO</span>
            </span>
          </div>

          <h1 className="py-hero-h1">
            {tr('Нөлден ойындар мен ЖИ-ге дейінгі толық Python жолы', 'Полный курс Python: от установки на ПК до игр и ИИ')}
          </h1>
          <p className="py-hero-desc">
            {tr(
              '8 тақырыптық әлем, 20 терең сабақ, интерактивті схемалар, жады отладчигі және компьютерге дайын жобалар. 1–2 сабақ тегін!',
              '8 иллюстрированных миров, 20 подробных уроков с тренажёрами, живым Питоном, отладчиком памяти и готовыми проектами для ПК. Уроки 1–2 бесплатно.',
            )}
          </p>
        </div>

        {/* Interactive procedural living Python canvas */}
        <div className="py-snake-stage">
          <canvas
            ref={canvasRef}
            width={720}
            height={210}
            className="py-snake-canvas"
            onPointerMove={(e) => {
              const p = toCanvasPoint(e.clientX, e.clientY);
              mouseRef.current = { x: p.x, y: p.y, active: true };
            }}
            onPointerLeave={() => {
              mouseRef.current.active = false;
            }}
            onClick={(e) => {
              const p = toCanvasPoint(e.clientX, e.clientY);
              orbRef.current = { x: p.x, y: p.y, active: true };
            }}
            aria-label={tr('Тірі Python жыланы — тінтуірмен бағыттап, басып тамақ бер', 'Интерактивный живой Питон — двигай курсор и кликай по полю')}
          />
          <div className="py-snake-hint">
            <span>🐍 {tr('Тінтуірмен бағытта немесе экранды бас — питон {py} жинайды', 'Веди курсор или кликни по арене — Питон поймает orb')}</span>
            {orbCount > 0 && <strong className="text-emerald-300">+{orbCount} 🪙</strong>}
          </div>
        </div>
      </div>

      {/* Tactile Dәpter status bar */}
      <div className="py-hud-strip">
        <div className="py-hud-pill" style={{ '--pill-accent': rank.current.color } as React.CSSProperties}>
          <span className="py-hud-kicker">{tr('Ранг', 'Ранг')}</span>
          <strong>
            {rank.current.icon} {rank.current.title[language]}
          </strong>
        </div>

        <div className="py-hud-pill" style={{ '--pill-accent': '#ffe14d' } as React.CSSProperties}>
          <span className="py-hud-kicker">Python XP</span>
          <strong>
            <Sparkles size={14} className="text-amber-300" /> {xp} XP
            {rank.next ? <small className="text-slate-400 font-normal"> / {rank.next.minXp}</small> : ''}
          </strong>
        </div>

        <div className="py-hud-pill" style={{ '--pill-accent': '#5ee38f' } as React.CSSProperties}>
          <span className="py-hud-kicker">{tr('Прогресс', 'Уроки')}</span>
          <strong>
            {completedCount} / {totalLessons}
          </strong>
        </div>

        <div className="py-hud-pill" style={{ '--pill-accent': '#ff8a3d' } as React.CSSProperties}>
          <span className="py-hud-kicker">{tr('Серия', 'Серия')}</span>
          <strong>
            <Flame size={14} className="text-orange-400" /> {streak} {tr('күн', 'дн.')}
          </strong>
        </div>

        <button
          type="button"
          className="py-hud-pro-btn"
          data-pro={pro || undefined}
          onClick={() => {
            if (!pro) onUpgradeClick();
          }}
        >
          <Crown size={14} />
          <span>{pro ? tr('PRO Белсенді', 'PRO Активен · 20/20') : tr('PRO ашу (3–20 сабақ)', 'Открыть все 20 с Pro')}</span>
        </button>
      </div>
    </section>
  );
};
