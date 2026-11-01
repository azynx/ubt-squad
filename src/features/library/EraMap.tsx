import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import base from '../historySources/batchBCMapBase.json';
import { AnimatePresence, m, useReducedMotion } from '../../design/motion/Motion';
import { formatYear, positionOf, yearAt, type PartChronicle } from './content/eras';
import type { MapPoint } from './content/types';

// One frame for the whole part, so the student sees peoples move across the same land.
const WEST = 42;
const EAST = 110;
const SOUTH = 36;
const NORTH = 58;
const W = 640;
const H = 310;
const x = (lon: number) => ((lon - WEST) / (EAST - WEST)) * W;
const y = (lat: number) => H - ((lat - SOUTH) / (NORTH - SOUTH)) * H;
const DEG = W / (EAST - WEST);
const PLAY_MS = 16000;

const LANDMARKS = [
  { label: 'Астана', lon: 71.43, lat: 51.13 },
  { label: 'Алматы', lon: 76.95, lat: 43.24 },
  { label: 'Ташкент', lon: 69.24, lat: 41.3 },
];

const ringPath = (rings: number[][][]) => rings.map(r => r.map(([lon, lat], i) => `${i ? 'L' : 'M'}${x(lon).toFixed(1)},${y(lat).toFixed(1)}`).join(' ') + ' Z').join(' ');
const LAND = base.land.map(r => ringPath(r as number[][][]));
const LAKES = base.lakes.map(r => ringPath(r as number[][][]));

/** A route drawn up to `progress`, with a moving head. */
function Route({ points, progress, color }: { points: [number, number][]; progress: number; color: string }) {
  const ref = useRef<SVGPathElement>(null);
  const [len, setLen] = useState(0);
  const d = points.map(([lon, lat], i) => `${i ? 'L' : 'M'}${x(lon)},${y(lat)}`).join(' ');
  useLayoutEffect(() => setLen(ref.current?.getTotalLength() ?? 0), [d]);
  const head = len && ref.current ? ref.current.getPointAtLength(len * progress) : null;
  return (
    <g className="lb-era-route">
      <path d={d} className="lb-era-route-ghost" />
      <path ref={ref} d={d} stroke={color} strokeDasharray={len} strokeDashoffset={len * (1 - progress)} className="lb-era-route-line" />
      {head && progress > 0 && progress < 1 && <circle cx={head.x} cy={head.y} r="6" fill={color} className="lb-era-route-head" />}
    </g>
  );
}

/**
 * «Дәуірлер картасы»: drag or play the years and watch peoples appear, move and
 * fade on the steppe; the chronicle band below shows who lived at the same time.
 */
export function EraMap({ chronicle, topic, points }: { chronicle: PartChronicle; topic: number; points?: MapPoint[] }) {
  const reduce = useReducedMotion();
  const focus = chronicle.focus[topic] ?? [];
  const startEra = chronicle.eras.find(e => e.id === focus[0]);
  const [pos, setPos] = useState(() => (startEra ? positionOf(chronicle.knots, (startEra.from + startEra.to) / 2) : 0));
  const [playing, setPlaying] = useState(false);
  const frame = useRef<number | null>(null);
  const started = useRef({ at: 0, from: 0 });
  const [picked, setPicked] = useState<number | null>(null);

  const year = yearAt(chronicle.knots, pos);

  const stop = useCallback(() => {
    if (frame.current !== null) cancelAnimationFrame(frame.current);
    frame.current = null;
    setPlaying(false);
  }, []);

  const play = () => {
    if (frame.current !== null) return stop();
    const from = pos >= 1 ? 0 : pos;
    started.current = { at: performance.now(), from };
    setPlaying(true);
    const tick = (now: number) => {
      const next = Math.min(1, started.current.from + (now - started.current.at) / PLAY_MS);
      setPos(next);
      if (next >= 1) stop();
      else frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  };

  useEffect(() => {
    const onHide = () => document.hidden && stop();
    document.addEventListener('visibilitychange', onHide);
    return () => {
      document.removeEventListener('visibilitychange', onHide);
      if (frame.current !== null) cancelAnimationFrame(frame.current);
    };
  }, [stop]);

  const seek = (next: number) => {
    const clamped = Math.max(0, Math.min(1, next));
    if (playing) started.current = { at: performance.now(), from: clamped };
    setPos(clamped);
  };

  const live = useMemo(
    () =>
      chronicle.eras
        .filter(e => year >= e.from && year <= e.to)
        .map(e => ({ era: e, areas: e.areas.filter(a => year >= (a.from ?? e.from) && year <= (a.to ?? e.to)) })),
    [chronicle.eras, year],
  );
  const lastEvent = [...chronicle.events].reverse().find(ev => ev.year <= year && year - ev.year < 260);

  return (
    <figure className="lb-era">
      <figcaption>
        <span>Дәуірлер картасы</span>
        <strong className="lb-era-year" aria-live="off">
          {formatYear(year, chronicle.yearly)}
        </strong>
      </figcaption>

      <div className="lb-era-stage">
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${formatYear(year, chronicle.yearly)}: ${live.map(l => l.era.name).join(', ') || 'белгілі мәдениет жоқ'}`}>
          <rect width={W} height={H} className="lb-map-water" />
          {LAND.map((d, i) => (
            <path key={`l${i}`} d={d} className="lb-map-land" fillRule="evenodd" />
          ))}
          {LAKES.map((d, i) => (
            <path key={`w${i}`} d={d} className="lb-map-water" fillRule="evenodd" />
          ))}
          {LANDMARKS.map(l => (
            <g key={l.label} className="lb-map-landmark">
              <rect x={x(l.lon) - 3} y={y(l.lat) - 3} width="6" height="6" />
              <text x={x(l.lon) + 7} y={y(l.lat) + 4}>{l.label}</text>
            </g>
          ))}

          <AnimatePresence>
            {live.flatMap(({ era, areas }) =>
              areas.map((a, i) => (
                <m.g
                  key={`${era.id}-${i}`}
                  initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.4 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 1.3 }}
                  transition={{ duration: 0.5 }}
                  style={{ transformOrigin: `${x(a.lon)}px ${y(a.lat)}px` }}
                  className="lb-era-area"
                  data-focus={focus.includes(era.id)}
                >
                  <circle cx={x(a.lon)} cy={y(a.lat)} r={a.r * DEG} fill={era.color} />
                  {i === 0 && (
                    <text x={x(a.lon)} y={y(a.lat) - a.r * DEG - 6}>
                      {era.name}
                    </text>
                  )}
                </m.g>
              )),
            )}
          </AnimatePresence>

          {chronicle.eras
            .filter(e => e.route && year >= e.route.from && year <= e.to)
            .map(e => (
              <Route key={e.id} points={e.route!.points} color={e.color} progress={Math.min(1, (year - e.route!.from) / (e.route!.to - e.route!.from))} />
            ))}

          {points?.map((p, i) => (
            <g key={p.label} className="lb-map-pin" data-on={picked === i} onClick={() => setPicked(picked === i ? null : i)}>
              <circle cx={x(p.lon)} cy={y(p.lat)} r="10" className="lb-map-dot" />
              <text x={x(p.lon)} y={y(p.lat) + 4}>{i + 1}</text>
            </g>
          ))}
          <text x={W - 14} y="22" className="lb-map-north">С ↑</text>
        </svg>

        <AnimatePresence mode="wait">
          {lastEvent && (
            <m.p
              key={lastEvent.year}
              className="lb-era-event"
              initial={reduce ? { opacity: 0 } : { opacity: 0, y: 10, rotate: -2 }}
              animate={{ opacity: 1, y: 0, rotate: -1 }}
              exit={{ opacity: 0, transition: { duration: 0.15 } }}
            >
              <b>{formatYear(lastEvent.year, true)}</b>
              {lastEvent.label}
            </m.p>
          )}
        </AnimatePresence>
      </div>

      <div className="lb-era-controls">
        <button type="button" className="lb-era-play" onClick={play} aria-label={playing ? 'Тоқтату' : 'Уақытты жүргізу'}>
          {playing ? <Pause size={18} /> : <Play size={18} />}
        </button>
        <div className="lb-era-scrub">
          {/* The chronicle band: one bar per people, the playhead shows who lived together. */}
          <div className="lb-era-band" aria-hidden="true">
            {chronicle.eras.map((e, i) => {
              const left = positionOf(chronicle.knots, e.from) * 100;
              const right = positionOf(chronicle.knots, e.to) * 100;
              // One row per people, spread over the band's height.
              const row = 64 / Math.max(1, chronicle.eras.length - 1);
              return (
                <span
                  key={e.id}
                  className="lb-era-bar"
                  data-focus={focus.includes(e.id)}
                  data-live={year >= e.from && year <= e.to}
                  style={{ left: `${left}%`, width: `${right - left}%`, top: 3 + i * row, height: Math.min(9, row - 1), background: e.color }}
                  onClick={() => seek(positionOf(chronicle.knots, (e.from + e.to) / 2))}
                >
                  {e.name}
                </span>
              );
            })}
            <i className="lb-era-head" style={{ left: `${pos * 100}%` }} />
          </div>
          <input
            type="range"
            min={0}
            max={1}
            step={0.001}
            value={pos}
            aria-label="Жыл"
            aria-valuetext={formatYear(year, chronicle.yearly)}
            onChange={e => seek(e.target.valueAsNumber)}
            onKeyDown={e => {
              const dir = ({ ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 } as Record<string, number>)[e.key];
              if (dir === undefined) return;
              e.preventDefault();
              seek(pos + dir * 0.02);
            }}
          />
        </div>
      </div>

      <div className="lb-era-legend">
        {chronicle.eras.map(e => (
          <button
            key={e.id}
            type="button"
            data-focus={focus.includes(e.id)}
            data-live={year >= e.from && year <= e.to}
            onClick={() => seek(positionOf(chronicle.knots, (e.from + e.to) / 2))}
          >
            <i style={{ background: e.color }} />
            {e.name}
          </button>
        ))}
      </div>

      {points && points.length > 0 && (
        <ol className="lb-map-key">
          {points.map((p, i) => (
            <li key={p.label}>
              <button type="button" aria-pressed={picked === i} onClick={() => setPicked(picked === i ? null : i)}>
                <b>{i + 1}</b>
                {p.label}
              </button>
            </li>
          ))}
        </ol>
      )}
      <p className="lb-map-note">Түсті шеңбер — халықтың негізгі мекені (жуық), шекара емес. Жылдар оқулықтағы шамамен алынған мерзімдер.</p>
    </figure>
  );
}
