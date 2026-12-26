import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Play, RotateCcw, Sparkles, Trophy, Pause } from 'lucide-react';
import type { AiVisual, CanvasCommand, GameConfig, PythonLang } from './types';

interface Props {
  canvasOps: CanvasCommand[];
  gameConfig: GameConfig | null;
  aiVisuals: AiVisual[];
  language: PythonLang;
}

function drawStarPath(ctx: CanvasRenderingContext2D, cx: number, cy: number, outerR: number) {
  const innerR = outerR * 0.44;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = -Math.PI / 2 + (i * Math.PI) / 5;
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

const CanvasPreview: React.FC<{ ops: CanvasCommand[] }> = ({ ops }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const el = canvasRef.current;
    if (!el) return;
    const ctx = el.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#070b14';
    ctx.fillRect(0, 0, 400, 300);

    for (const op of ops) {
      if (op.type === 'clear') {
        ctx.fillStyle = op.color;
        ctx.fillRect(0, 0, 400, 300);
      } else if (op.type === 'grid') {
        ctx.strokeStyle = op.color;
        ctx.lineWidth = 1;
        for (let x = 0; x <= 400; x += op.step) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, 300);
          ctx.stroke();
        }
        for (let y = 0; y <= 300; y += op.step) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(400, y);
          ctx.stroke();
        }
      } else if (op.type === 'rect') {
        if (op.fill === false) {
          ctx.strokeStyle = op.color;
          ctx.lineWidth = 2;
          ctx.strokeRect(op.x, op.y, op.w, op.h);
        } else {
          ctx.fillStyle = op.color;
          ctx.fillRect(op.x, op.y, op.w, op.h);
        }
      } else if (op.type === 'circle') {
        ctx.beginPath();
        ctx.arc(op.x, op.y, Math.max(1, op.r), 0, Math.PI * 2);
        if (op.fill === false) {
          ctx.strokeStyle = op.color;
          ctx.lineWidth = 2;
          ctx.stroke();
        } else {
          ctx.fillStyle = op.color;
          ctx.fill();
        }
      } else if (op.type === 'line') {
        ctx.strokeStyle = op.color;
        ctx.lineWidth = op.width || 2;
        ctx.beginPath();
        ctx.moveTo(op.x1, op.y1);
        ctx.lineTo(op.x2, op.y2);
        ctx.stroke();
      } else if (op.type === 'star') {
        ctx.fillStyle = op.color;
        drawStarPath(ctx, op.x, op.y, Math.max(4, op.r));
        ctx.fill();
      } else if (op.type === 'text') {
        ctx.fillStyle = op.color;
        ctx.font = `700 ${op.size || 15}px Inter, system-ui, sans-serif`;
        ctx.fillText(op.text, op.x, op.y);
      }
    }
  }, [ops]);

  return (
    <div className="py-canvas-wrap">
      <canvas ref={canvasRef} width={400} height={300} aria-label="Python Canvas Output" />
    </div>
  );
};

/* ────────────────────── Playable 60fps Mini-Game Engine ────────────────────── */

const PlayableGameArena: React.FC<{ config: GameConfig; language: PythonLang }> = ({ config, language }) => {
  const tr = (kk: string, ru: string) => (language === 'ru' ? ru : kk);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [running, setRunning] = useState(true);
  const [score, setScore] = useState(0);
  const [won, setWon] = useState(false);

  const dirRef = useRef<{ dx: number; dy: number }>({ dx: 1, dy: 0 });
  const paddleXRef = useRef(170);
  const paddleYRef = useRef(120);
  const scoreRef = useRef(0);

  const resetGame = useCallback(() => {
    scoreRef.current = 0;
    setScore(0);
    setWon(false);
    setRunning(true);
    dirRef.current = { dx: 1, dy: 0 };
    paddleXRef.current = 170;
    paddleYRef.current = 120;
  }, []);

  useEffect(() => {
    resetGame();
  }, [config, resetGame]);

  const steer = useCallback(
    (dir: 'up' | 'down' | 'left' | 'right') => {
      if (config.mode === 'snake') {
        const cur = dirRef.current;
        if (dir === 'up' && cur.dy !== 1) dirRef.current = { dx: 0, dy: -1 };
        if (dir === 'down' && cur.dy !== -1) dirRef.current = { dx: 0, dy: 1 };
        if (dir === 'left' && cur.dx !== 1) dirRef.current = { dx: -1, dy: 0 };
        if (dir === 'right' && cur.dx !== -1) dirRef.current = { dx: 1, dy: 0 };
      } else if (config.mode === 'catcher') {
        if (dir === 'left') paddleXRef.current = Math.max(0, paddleXRef.current - 34);
        if (dir === 'right') paddleXRef.current = Math.min(330, paddleXRef.current + 34);
      } else if (config.mode === 'pong') {
        if (dir === 'up') paddleYRef.current = Math.max(0, paddleYRef.current - 28);
        if (dir === 'down') paddleYRef.current = Math.min(230, paddleYRef.current + 28);
      }
    },
    [config.mode],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'TEXTAREA' || target.tagName === 'INPUT')) return;
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        steer('up');
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        e.preventDefault();
        steer('down');
      } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        steer('left');
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        steer('right');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [steer]);

  useEffect(() => {
    const el = canvasRef.current;
    if (!el) return;
    const ctx = el.getContext('2d');
    if (!ctx) return;

    const CELL = 20;
    const COLS = 20;
    const ROWS = 15;
    let snake = [
      { x: 7, y: 7 },
      { x: 6, y: 7 },
      { x: 5, y: 7 },
    ];
    let food = { x: 14, y: 7 };
    let drops: Array<{ x: number; y: number; bad: boolean; v: number }> = [];
    let ball = { x: 200, y: 150, vx: 2.2 + config.speed * 0.3, vy: 1.8 + config.speed * 0.25 };
    let aiPaddleY = 120;
    let tickCount = 0;
    let rafId = 0;

    const stepMs = Math.max(60, 210 - config.speed * 15);
    let lastSnakeTick = performance.now();

    const frame = (now: number) => {
      ctx.fillStyle = config.bgColor || '#070b14';
      ctx.fillRect(0, 0, 400, 300);

      // Subtle background grid
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.08)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx <= 400; gx += 40) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, 300);
        ctx.stroke();
      }

      if (running && !won) {
        if (config.mode === 'snake') {
          if (now - lastSnakeTick >= stepMs) {
            lastSnakeTick = now;
            const head = {
              x: (snake[0].x + dirRef.current.dx + COLS) % COLS,
              y: (snake[0].y + dirRef.current.dy + ROWS) % ROWS,
            };
            snake.unshift(head);
            if (head.x === food.x && head.y === food.y) {
              scoreRef.current += 1;
              setScore(scoreRef.current);
              food = { x: Math.floor(Math.random() * COLS), y: Math.floor(Math.random() * ROWS) };
              if (scoreRef.current >= config.winScore) setWon(true);
            } else {
              snake.pop();
            }
          }
        } else if (config.mode === 'catcher') {
          tickCount++;
          if (tickCount % Math.max(20, 48 - config.speed * 3) === 0) {
            drops.push({
              x: 18 + Math.random() * 364,
              y: -12,
              bad: Math.random() < 0.25,
              v: 1.6 + config.speed * 0.35,
            });
          }
          drops = drops.filter((d) => {
            d.y += d.v;
            const hitPaddle = d.y >= 264 && d.y <= 284 && d.x >= paddleXRef.current - 6 && d.x <= paddleXRef.current + 76;
            if (hitPaddle) {
              scoreRef.current = Math.max(0, scoreRef.current + (d.bad ? -1 : 1));
              setScore(scoreRef.current);
              if (scoreRef.current >= config.winScore) setWon(true);
              return false;
            }
            return d.y < 312;
          });
        } else if (config.mode === 'pong') {
          ball.x += ball.vx;
          ball.y += ball.vy;
          if (ball.y <= 8 || ball.y >= 292) ball.vy *= -1;
          aiPaddleY += (ball.y - 35 - aiPaddleY) * 0.08;
          // Player paddle (left)
          if (ball.x <= 26 && ball.y >= paddleYRef.current && ball.y <= paddleYRef.current + 70 && ball.vx < 0) {
            ball.vx = Math.abs(ball.vx);
            scoreRef.current += 1;
            setScore(scoreRef.current);
            if (scoreRef.current >= config.winScore) setWon(true);
          }
          // AI paddle (right)
          if (ball.x >= 374 && ball.y >= aiPaddleY && ball.y <= aiPaddleY + 70 && ball.vx > 0) {
            ball.vx = -Math.abs(ball.vx);
          }
          if (ball.x < 0 || ball.x > 400) {
            ball.x = 200;
            ball.y = 150;
            ball.vx = (ball.vx > 0 ? 1 : -1) * (2.2 + config.speed * 0.3);
          }
        }
      }

      // Draw Mode Entities
      if (config.mode === 'snake') {
        ctx.fillStyle = config.targetColor || '#fbbf24';
        drawStarPath(ctx, food.x * CELL + CELL / 2, food.y * CELL + CELL / 2, 9);
        ctx.fill();
        snake.forEach((seg, idx) => {
          ctx.fillStyle = idx === 0 ? config.playerColor || '#22d3ee' : 'rgba(56, 189, 248, 0.72)';
          ctx.fillRect(seg.x * CELL + 2, seg.y * CELL + 2, CELL - 4, CELL - 4);
        });
      } else if (config.mode === 'catcher') {
        drops.forEach((d) => {
          ctx.fillStyle = d.bad ? '#fb7185' : config.targetColor || '#fbbf24';
          ctx.beginPath();
          ctx.arc(d.x, d.y, 9, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.fillStyle = config.playerColor || '#a855f7';
        ctx.fillRect(paddleXRef.current, 270, 70, 14);
      } else if (config.mode === 'pong') {
        ctx.fillStyle = config.playerColor || '#34d399';
        ctx.fillRect(14, paddleYRef.current, 10, 70);
        ctx.fillStyle = config.targetColor || '#fb7185';
        ctx.fillRect(376, aiPaddleY, 10, 70);
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath();
        ctx.arc(ball.x, ball.y, 8, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, [config, running, won]);

  return (
    <div className="py-stage">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-extrabold text-cyan-300">{config.title}</span>
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-400/40 text-amber-200 font-bold">
            🏆 {score} / {config.winScore}
          </span>
          <button type="button" className="py-btn" onClick={() => setRunning((r) => !r)}>
            {running ? <Pause size={13} /> : <Play size={13} />}
            {running ? tr('Пауза', 'Пауза') : tr('Ойнау', 'Играть')}
          </button>
          <button type="button" className="py-btn" onClick={resetGame}>
            <RotateCcw size={13} />
          </button>
        </div>
      </div>

      <div className="py-canvas-wrap">
        <canvas ref={canvasRef} width={400} height={300} />
      </div>

      {won && (
        <div className="flex items-center justify-center gap-2 text-xs font-extrabold text-emerald-300 bg-emerald-500/15 border border-emerald-400/40 rounded-xl py-2 px-3">
          <Trophy size={15} />
          <span>{tr('Жеңіс! Python ойының мақсатқа жетті!', 'Победа! Твоя Python-игра пройдена!')}</span>
        </div>
      )}

      <div className="py-dpad" aria-label={tr('Ойын басқаруы', 'Управление игрой')}>
        {(config.mode === 'snake' || config.mode === 'pong') && (
          <>
            <button type="button" className="py-btn" onClick={() => steer('up')}>▲</button>
            <button type="button" className="py-btn" onClick={() => steer('down')}>▼</button>
          </>
        )}
        {(config.mode === 'snake' || config.mode === 'catcher') && (
          <>
            <button type="button" className="py-btn" onClick={() => steer('left')}>◀</button>
            <button type="button" className="py-btn" onClick={() => steer('right')}>▶</button>
          </>
        )}
      </div>
    </div>
  );
};

/* ────────────────────── AI / Machine Learning Charts ────────────────────── */

const AiVisualCard: React.FC<{ vis: AiVisual; language: PythonLang }> = ({ vis, language }) => {
  const tr = (kk: string, ru: string) => (language === 'ru' ? ru : kk);

  if (vis.kind === 'linear') {
    const allX = [...vis.xs, ...vis.predictions.map((p) => p.x)];
    const allY = [...vis.ys, ...vis.predictions.map((p) => p.y)];
    const minX = Math.min(...allX) - 1;
    const maxX = Math.max(...allX) + 1;
    const minY = Math.min(...allY) - 10;
    const maxY = Math.max(...allY) + 10;
    const toSvgX = (x: number) => 28 + ((x - minX) / Math.max(1e-6, maxX - minX)) * 310;
    const toSvgY = (y: number) => 155 - ((y - minY) / Math.max(1e-6, maxY - minY)) * 128;

    const lineY1 = vis.weight * minX + vis.bias;
    const lineY2 = vis.weight * maxX + vis.bias;

    return (
      <div className="py-ai-card">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-extrabold text-purple-300 flex items-center gap-1.5">
            <Sparkles size={14} /> Linear Regression ML
          </span>
          <span className="text-emerald-300 font-bold">
            R² = {vis.r2} · y = {vis.weight}x + {vis.bias}
          </span>
        </div>
        <svg viewBox="0 0 360 175" className="w-full h-auto bg-slate-950/70 rounded-xl border border-slate-800">
          <line x1="28" y1="155" x2="345" y2="155" stroke="#334155" strokeWidth="1" />
          <line x1="28" y1="20" x2="28" y2="155" stroke="#334155" strokeWidth="1" />
          <line
            x1={toSvgX(minX)}
            y1={toSvgY(lineY1)}
            x2={toSvgX(maxX)}
            y2={toSvgY(lineY2)}
            stroke="#a855f7"
            strokeWidth="2.5"
            strokeDasharray="5 3"
          />
          {vis.xs.map((x, idx) => (
            <circle key={idx} cx={toSvgX(x)} cy={toSvgY(vis.ys[idx])} r="4.5" fill="#22d3ee" />
          ))}
          {vis.predictions.map((p, idx) => (
            <g key={`p-${idx}`}>
              <circle cx={toSvgX(p.x)} cy={toSvgY(p.y)} r="6" fill="#fbbf24" stroke="#0f172a" strokeWidth="2" />
              <text x={toSvgX(p.x) - 18} y={Math.max(16, toSvgY(p.y) - 10)} fill="#fde68a" fontSize="10" fontWeight="700">
                {p.x}→{Math.round(p.y)}
              </text>
            </g>
          ))}
        </svg>
        <div className="text-[11px] text-slate-400">
          🔵 {tr('Үйрету деректері', 'Обучающие точки')} · 🟡 {tr('ИИ болжамы', 'Предсказание ИИ')}
        </div>
      </div>
    );
  }

  if (vis.kind === 'sentiment') {
    const color =
      vis.label === 'positive' ? 'text-emerald-300 border-emerald-400/40' : vis.label === 'negative' ? 'text-rose-300 border-rose-400/40' : 'text-slate-300 border-slate-600';
    return (
      <div className="py-ai-card">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="font-bold text-slate-200 truncate">“{vis.text}”</span>
          <span className={`px-2 py-0.5 rounded-full border font-extrabold uppercase ${color}`}>
            {vis.label} · {vis.confidence}%
          </span>
        </div>
        {vis.matched.length > 0 && (
          <div className="flex flex-wrap gap-1.5 text-[11px]">
            {vis.matched.map((tok, i) => (
              <span key={i} className="px-2 py-0.5 rounded bg-slate-800 text-cyan-200">
                {tok}
              </span>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="py-ai-card">
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="font-bold text-slate-200 truncate">“{vis.text}”</span>
        <span className="px-2 py-0.5 rounded-full bg-cyan-500/15 border border-cyan-400/40 text-cyan-200 font-extrabold">
          {vis.bestIntent}
        </span>
      </div>
    </div>
  );
};

export const PythonVisualStage: React.FC<Props> = ({ canvasOps, gameConfig, aiVisuals, language }) => {
  const tr = (kk: string, ru: string) => (language === 'ru' ? ru : kk);
  const hasAnything = canvasOps.length > 0 || !!gameConfig || aiVisuals.length > 0;

  if (!hasAnything) {
    return (
      <div className="text-center py-8 text-xs text-slate-400 space-y-2">
        <div className="text-2xl">🎨 🎮 🤖</div>
        <p className="m-0 font-semibold text-slate-300">
          {tr(
            'Мұнда Python кодыңыз салған графика, мини-ойындар және ИИ графиктері көрсетіледі.',
            'Здесь оживают графика Canvas, твои мини-игры и графики машинного обучения.',
          )}
        </p>
        <p className="m-0">
          {tr(
            'canvas.circle(...), game.setup(...) немесе ai.train_linear(...) командаларын іске қосып көр!',
            'Запусти код с canvas.circle(...), game.setup(...) или ai.train_linear(...), чтобы увидеть магию.',
          )}
        </p>
      </div>
    );
  }

  return (
    <div className="py-stage">
      {gameConfig && <PlayableGameArena config={gameConfig} language={language} />}
      {canvasOps.length > 0 && <CanvasPreview ops={canvasOps} />}
      {aiVisuals.map((vis, idx) => (
        <AiVisualCard key={idx} vis={vis} language={language} />
      ))}
    </div>
  );
};
