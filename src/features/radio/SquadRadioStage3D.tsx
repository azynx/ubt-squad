import React, { useEffect, useRef, useState } from 'react';
import { squadBeatEngine } from './beatEngine';
import type { RadioSpeaker, StageTheme } from './types';

interface Props {
  theme: StageTheme;
  activeSpeaker: RadioSpeaker | null;
  isPlaying: boolean;
  isCallerOnLine: boolean;
  title: string;
  reducedMotion?: boolean;
}

/**
 * Lightweight (<18 KB, 0 external textures/GLB) 3D Podcast Stage inspired by
 * classic moody emerald-gold & crimson-velvet studio posters: CSS preserve-3d depth,
 * pointer parallax, two sculpted 3D studio armchairs + condenser mics on boom stands,
 * and an audio-reactive WebAudio Canvas backdrop with volumetric dust cones.
 */
export const SquadRadioStage3D: React.FC<Props> = ({
  theme,
  activeSpeaker,
  isPlaying,
  isCallerOnLine,
  title,
  reducedMotion = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = 860;
    const h = 420;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const dust = Array.from({ length: 34 }, (_, i) => ({
      x: ((i * 197) % w),
      y: ((i * 89) % h),
      r: 0.9 + (i % 3) * 0.6,
      sp: 0.16 + (i % 5) * 0.07,
      a: 0.14 + (i % 4) * 0.08,
    }));

    let raf = 0;
    let tick = 0;

    const draw = () => {
      tick += 0.035;
      ctx.clearRect(0, 0, w, h);

      const { pulse, active: beatActive } = squadBeatEngine.getBeatProgress();
      const energy = isPlaying ? Math.max(0.28, beatActive ? pulse : 0.42) : 0.1;

      const beamColor =
        theme === 'crimson'
          ? 'rgba(254, 240, 199, '
          : theme === 'phonk'
            ? 'rgba(255, 106, 43, '
            : 'rgba(250, 204, 21, ';

      // Left spotlight cone (over Damir chair)
      const leftIntensity = activeSpeaker === 'damir' ? 0.22 : 0.09;
      const lg = ctx.createRadialGradient(225, 0, 12, 225, 210, 290);
      lg.addColorStop(0, `${beamColor}${leftIntensity + energy * 0.08})`);
      lg.addColorStop(1, `${beamColor}0)`);
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.moveTo(155, 0);
      ctx.lineTo(295, 0);
      ctx.lineTo(400, h);
      ctx.lineTo(50, h);
      ctx.closePath();
      ctx.fill();

      // Right spotlight cone (over Ailyn chair)
      const rightIntensity = activeSpeaker === 'ailyn' ? 0.22 : 0.09;
      const rg = ctx.createRadialGradient(w - 225, 0, 12, w - 225, 210, 290);
      rg.addColorStop(0, `${beamColor}${rightIntensity + energy * 0.08})`);
      rg.addColorStop(1, `${beamColor}0)`);
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.moveTo(w - 295, 0);
      ctx.lineTo(w - 155, 0);
      ctx.lineTo(w - 50, h);
      ctx.lineTo(w - 400, h);
      ctx.closePath();
      ctx.fill();

      // Caller red broadcast wash when interrupting live
      if (isCallerOnLine || activeSpeaker === 'caller') {
        const cg = ctx.createRadialGradient(w / 2, h * 0.42, 10, w / 2, h * 0.42, 280);
        cg.addColorStop(0, 'rgba(244, 63, 94, 0.28)');
        cg.addColorStop(1, 'rgba(244, 63, 94, 0)');
        ctx.fillStyle = cg;
        ctx.fillRect(0, 0, w, h);
      }

      // Reactive center floor frequency rings + waveform arc
      if (isPlaying || isCallerOnLine) {
        const ringAlpha = 0.25 + energy * 0.35;
        ctx.strokeStyle =
          activeSpeaker === 'caller' || isCallerOnLine
            ? `rgba(255, 71, 87, ${ringAlpha})`
            : theme === 'phonk'
              ? `rgba(124, 183, 255, ${ringAlpha})`
              : `rgba(255, 225, 77, ${ringAlpha})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        const rx = 140 + (reducedMotion ? 0 : Math.sin(tick * 2) * 14 * energy);
        ctx.ellipse(w / 2, h - 54, rx, 26 + energy * 8, 0, 0, Math.PI * 2);
        ctx.stroke();

        // Subtle animated bars behind chairs
        const barCount = 26;
        const barW = 8;
        const startX = w / 2 - ((barCount * (barW + 6)) / 2);
        for (let i = 0; i < barCount; i++) {
          const norm = Math.abs(Math.sin(tick * 3.1 + i * 0.55));
          const bh = 8 + norm * 42 * energy;
          ctx.fillStyle =
            i % 2 === 0
              ? `rgba(250, 204, 21, ${0.14 + energy * 0.24})`
              : `rgba(255, 255, 255, ${0.1 + energy * 0.16})`;
          ctx.fillRect(startX + i * (barW + 6), h - 84 - bh, barW, bh);
        }
      }

      // Floating volumetric dust particles
      for (const p of dust) {
        if (!reducedMotion) {
          p.y -= p.sp;
          if (p.y < -5) p.y = h + 5;
        }
        ctx.fillStyle = `rgba(255, 248, 220, ${p.a})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!reducedMotion) {
        raf = window.requestAnimationFrame(draw);
      }
    };

    draw();
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, [theme, activeSpeaker, isPlaying, isCallerOnLine, reducedMotion]);

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -ny * 7, ry: nx * 9 });
  };

  return (
    <div
      className={`radio-stage-3d radio-stage-3d--${theme}`}
      onPointerMove={handleMove}
      onPointerLeave={() => setTilt({ rx: 0, ry: 0 })}
    >
      <div
        className="radio-stage-scene"
        style={{
          transform: `rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg)`,
        }}
      >
        <canvas ref={canvasRef} className="radio-stage-canvas" aria-hidden="true" />

        {/* Backstage giant poster typography (inspired by Crafted & SEP TALK references) */}
        <div className="radio-backdrop-type" aria-hidden="true">
          <div className="radio-backdrop-kicker">
            <span>A PODCAST · 3D STUDIO</span>
            <span className={`radio-onair-lamp ${isPlaying || isCallerOnLine ? 'is-live' : ''}`}>
              {isCallerOnLine ? '● CALLER ON LINE' : isPlaying ? '● ON AIR' : 'STANDBY'}
            </span>
          </div>
          <div className="radio-backdrop-word">
            <span className="word-top">SQUAD</span>
            <span className="word-bottom">TALK</span>
          </div>
          <span className="radio-chalk-tag radio-chalk-left">для двоих ↘</span>
          <span className="radio-chalk-tag radio-chalk-right">↙ ворвись в эфир</span>
        </div>

        {/* 3D Wood/Obsidian Studio Floor Plane */}
        <div className="radio-floor-3d" aria-hidden="true" />

        {/* Left 3D Armchair + Host: Damir */}
        <div className={`radio-seat radio-seat--left ${activeSpeaker === 'damir' ? 'is-speaking' : ''}`}>
          <div className="radio-chair radio-chair--mustard">
            <div className="chair-back">
              <span className="chair-rib" />
              <span className="chair-rib" />
              <span className="chair-rib" />
              <span className="chair-rib" />
            </div>
            <div className="chair-cushion" />
            <div className="chair-arm chair-arm-l" />
            <div className="chair-arm chair-arm-r" />
            <div className="chair-base" />
          </div>
          <div className="radio-host-pill radio-host-pill--damir">
            <span className="dot" />
            <span>Дамир · Дерзкий</span>
          </div>
        </div>

        {/* Center-front Dual 3D Condenser Mics on Shock-Mount Stands */}
        <div className="radio-mics-cluster" aria-hidden="true">
          <div className={`radio-mic-rig ${activeSpeaker === 'damir' ? 'is-active' : ''}`}>
            <div className="mic-capsule">
              <div className="mic-grille" />
              <div className="mic-shock" />
            </div>
            <div className="mic-pole" />
            <div className="mic-tripod" />
          </div>
          <div className={`radio-mic-rig ${activeSpeaker === 'ailyn' ? 'is-active' : ''}`}>
            <div className="mic-capsule">
              <div className="mic-grille" />
              <div className="mic-shock" />
            </div>
            <div className="mic-pole" />
            <div className="mic-tripod" />
          </div>
        </div>

        {/* Right 3D Armchair + Host: Ailyn */}
        <div className={`radio-seat radio-seat--right ${activeSpeaker === 'ailyn' ? 'is-speaking' : ''}`}>
          <div className="radio-chair radio-chair--cognac">
            <div className="chair-back" />
            <div className="chair-cushion" />
            <div className="chair-arm chair-arm-l" />
            <div className="chair-arm chair-arm-r" />
            <div className="chair-base" />
          </div>
          <div className="radio-host-pill radio-host-pill--ailyn">
            <span className="dot" />
            <span>Айлин · 140/140</span>
          </div>
        </div>

        {/* Floating Episode Title Ribbon */}
        <div className="radio-stage-caption">
          <span className="truncate">{title}</span>
        </div>
      </div>
    </div>
  );
};
