import React, { useState } from 'react';
import { ArrowRight, Rocket, Star } from 'lucide-react';
import { useSatText } from '../i18n';
import type { SkillId } from '../types';
import { Rich } from '../ui/RichText';
import { L } from './copy';
import { FAMILY, equation, stretchFor, valueAt, type Shape } from './model/functions';
import { MISSIONS, collected, starsFor, type Mission } from './model/missions';
import { prefersStill, useFrames, useTween } from './motion';
import { Slider } from './parts/Explainer';
import { Plane, type View } from './parts/Plane';
import { RexHero } from './parts/RexHero';

const VIEW: View = { x: [-6, 6], y: [-4, 5] };
const KEY = 'sat_lab_missions';
const FLIGHT_SECONDS = 2.4;
const half = (value: number) => Math.round(value * 2) / 2;

function readStars(): Record<string, number> {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || '{}');
    return saved && typeof saved === 'object' ? saved : {};
  } catch {
    return {};
  }
}

function Prop({ kind }: { kind: Mission['prop'] }) {
  switch (kind) {
    case 'star':
      return <path d="M0-16L5-5L16-5L7 3L10 15L0 8L-10 15L-7 3L-16-5L-5-5Z" />;
    case 'coin':
      return <><circle r="14" /><path className="lab-prop-detail" d="M0-7V7M-4-4H2A3 3 0 0 1 2 2H-4" /></>;
    case 'ring':
      return <ellipse className="lab-prop-ring" rx="9" ry="20" />;
    case 'drone':
      return <><rect x="-11" y="-7" width="22" height="14" rx="5" /><path className="lab-prop-detail" d="M-11-6L-19-13M11-6L19-13M-25-13H-13M13-13H25" /></>;
  }
}

export function MissionsLab({ onPractice }: { onPractice?: (skill: SkillId) => void }) {
  const { tri } = useSatText();
  const [stars, setStars] = useState<Record<string, number>>(readStars);
  const [index, setIndex] = useState(() => Math.max(0, MISSIONS.findIndex((mission) => !stars[mission.id])));
  const mission = MISSIONS[index];

  const win = (earned: number) => {
    const next = { ...stars, [mission.id]: Math.max(earned, stars[mission.id] ?? 0) };
    setStars(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      /* kept for this visit */
    }
  };

  return (
    <div className="lab-section">
      <ol className="lab-levels">
        {MISSIONS.map((item, i) => (
          <li key={item.id}>
            <button type="button" aria-pressed={i === index} onClick={() => setIndex(i)} title={tri(item.title)}>
              <b>{i + 1}</b>
              <span className="lab-stars" aria-label={`${stars[item.id] ?? 0} / 3`}>
                {[1, 2, 3].map((n) => <Star key={n} data-on={n <= (stars[item.id] ?? 0)} aria-hidden="true" />)}
              </span>
            </button>
          </li>
        ))}
      </ol>
      <Level
        key={mission.id}
        mission={mission}
        onWin={win}
        onNext={index + 1 < MISSIONS.length ? () => setIndex(index + 1) : undefined}
        onPractice={onPractice}
      />
    </div>
  );
}

function Level({ mission, onWin, onNext, onPractice }: {
  mission: Mission;
  onWin: (stars: number) => void;
  onNext?: () => void;
  onPractice?: (skill: SkillId) => void;
}) {
  const { tri } = useSatText();
  const family = FAMILY[mission.family];
  const [shape, , jump] = useTween<Shape>(mission.start);
  const [tries, setTries] = useState(0);
  /** 0..1 in flight, null on the ground. */
  const [flight, setFlight] = useState<number | null>(null);
  const [outcome, setOutcome] = useState<'won' | 'missed' | null>(null);

  const flying = flight !== null;
  const hits = collected(mission, shape);
  const [from, to] = mission.path;
  const heroX = flying ? from + (to - from) * flight : from;

  const land = () => {
    setFlight(null);
    const won = collected(mission, shape).every(Boolean);
    setOutcome(won ? 'won' : 'missed');
    if (won) onWin(starsFor(tries));
  };

  useFrames(flying, (dt) => {
    if (flight === null) return;
    if (flight >= 1) land();
    else setFlight(Math.min(1, flight + dt / FLIGHT_SECONDS));
  });

  const launch = () => {
    setTries(tries + 1);
    setOutcome(null);
    setFlight(prefersStill() ? 1 : 0);
  };

  const edit = (patch: Partial<Shape>) => {
    if (flying) return;
    setOutcome(null);
    jump(patch);
  };

  const gripX = shape.h + family.grip;
  const heroY = valueAt(family, shape, heroX);
  const ahead = valueAt(family, shape, heroX + 0.05);
  const tilt = Number.isFinite(ahead - heroY) ? (Math.atan2(-(ahead - heroY), 0.05) * 180) / Math.PI : 0;

  return (
    <div className="lab-board">
      <div className="lab-stage lab-night">
        <Plane
          view={VIEW}
          label={tri(mission.title)}
          curves={[{ id: 'main', f: (x) => valueAt(family, shape, x), from: family.fromZero ? shape.h : undefined }]}
          vertical={family.vertical ? [shape.h] : []}
          handles={flying ? [] : [
            { id: 'move', kind: 'move', label: tri(L.shift), x: shape.h, y: shape.k, onMove: (x, y) => edit({ h: half(x), k: half(y) }) },
            { id: 'stretch', kind: 'stretch', label: tri(L.stretch), x: gripX, y: valueAt(family, shape, gripX), onMove: (_, y) => edit({ a: stretchFor(family, shape, y) }) },
          ]}
        >
          {({ sx, sy }) => (
            <g className="lab-scene" aria-hidden="true">
              {mission.targets.map(([x, y], i) => {
                // A target lights up as Rex passes it.
                const taken = hits[i] && ((flying && heroX >= x - 0.1) || outcome === 'won');
                return (
                  <g key={i} className="lab-prop" data-taken={taken} transform={`translate(${sx(x)} ${sy(y)})`}>
                    <Prop kind={mission.prop} />
                  </g>
                );
              })}
              {flying && Number.isFinite(heroY) && heroY > VIEW.y[0] - 1 && heroY < VIEW.y[1] + 1 && (
                <g transform={`translate(${sx(heroX)} ${sy(heroY)}) rotate(${Math.max(-70, Math.min(70, tilt))})`}>
                  <RexHero pose="fly" scale={0.62} lean={0.8} />
                </g>
              )}
            </g>
          )}
        </Plane>
      </div>

      <div className="lab-side">
        <h3>{tri(mission.title)}</h3>
        <p>{tri(mission.story)}</p>
        <p className="lab-equation" lang="en" data-won={outcome === 'won'}><Rich text={`\`${equation(family, shape)}\``} /></p>
        <div className="lab-sliders">
          <Slider symbol="a" label={tri(L.stretch)} value={shape.a} min={-6} max={6} step={0.25} onChange={(a) => edit({ a })} />
          <Slider symbol="h" label={tri(L.right)} value={shape.h} min={-5} max={5} step={0.5} onChange={(h) => edit({ h })} />
          <Slider symbol="k" label={tri(L.up)} value={shape.k} min={-4} max={5} step={0.5} onChange={(k) => edit({ k })} />
        </div>
        <button type="button" className="st-btn st-btn--big" onClick={launch} disabled={flying}>
          <Rocket aria-hidden="true" />
          {tri(flying ? L.flying : L.launch)}
        </button>
        <div role="status">
          {outcome === 'missed' && <p className="lab-miss">{tri(L.missed)} {hits.filter(Boolean).length}/{hits.length}</p>}
          {outcome === 'won' && (
            <div className="lab-cleared">
              <p className="lab-win">{tri(L.cleared)}</p>
              <p><b>{tri(L.whatLearned)}.</b> {tri(mission.learned)}</p>
              <div className="lab-row">
                {onNext && (
                  <button type="button" className="st-btn" onClick={onNext}>
                    {tri(L.nextMission)}
                    <ArrowRight aria-hidden="true" />
                  </button>
                )}
                {onPractice && <button type="button" className="st-link" onClick={() => onPractice(mission.skill)}>{tri(L.practiceThis)}</button>}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
