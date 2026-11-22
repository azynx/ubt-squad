import React, { useMemo, useState } from 'react';
import { Ghost, RotateCcw } from 'lucide-react';
import { useSatText } from '../i18n';
import { Rich } from '../ui/RichText';
import { L } from './copy';
import { FAMILIES, FAMILY, equation, matches, stretchFor, valueAt, type Family, type FamilyId, type Shape } from './model/functions';
import { useTween } from './motion';
import { Explainer, Slider, type Step } from './parts/Explainer';
import { Plane, curvePath, type View } from './parts/Plane';

const VIEW: View = { x: [-6, 6], y: [-5, 5] };
const THUMB: View = { x: [-4, 4], y: [-3, 3.5] };
const half = (value: number) => Math.round(value * 2) / 2;

function Thumb({ family }: { family: Family }) {
  const sx = (x: number) => (x - THUMB.x[0]) * 15;
  const sy = (y: number) => (THUMB.y[1] - y) * 15;
  const d = curvePath((x) => valueAt(family, family.start, x), THUMB, sx, sy, family.fromZero ? 0 : undefined);
  return (
    <svg viewBox="0 0 120 97.5" className="lab-thumb" aria-hidden="true">
      {[15, 30, 45, 60, 75, 90, 105].map((x) => <line key={`x${x}`} x1={x} x2={x} y1="0" y2="97.5" />)}
      {[7.5, 22.5, 37.5, 67.5, 82.5].map((y) => <line key={`y${y}`} y1={y} y2={y} x1="0" x2="120" />)}
      <path className="lab-thumb-axis" d="M0 52.5H120M60 0V97.5" />
      {family.horizontal?.filter((level) => level !== 0).map((level) => (
        <line key={level} className="lab-thumb-dash" y1={sy(level)} y2={sy(level)} x1="0" x2="120" />
      ))}
      <path className="lab-thumb-curve" d={d} pathLength={1} />
    </svg>
  );
}

export function FunctionsLab({ initial = 'quadratic', autoPlay, compact }: { initial?: FamilyId; autoPlay?: boolean; compact?: boolean }) {
  const [id, setId] = useState<FamilyId>(initial);
  const { tri } = useSatText();
  return (
    <div className="lab-section">
      {!compact && (
        <div className="lab-gallery">
          {FAMILIES.map((family) => (
            <button key={family.id} type="button" aria-pressed={family.id === id} onClick={() => setId(family.id)}>
              <b>{tri(family.name)}</b>
              <span className="lab-gallery-formula" lang="en"><Rich text={`\`${family.parent}\``} /></span>
              <Thumb family={family} />
              {!family.onSat && <small>{tri(L.beyond)}</small>}
            </button>
          ))}
        </div>
      )}
      <FamilyBoard key={id} family={FAMILY[id]} autoPlay={autoPlay} />
    </div>
  );
}

function newGoal(family: Family): Shape {
  const pick = (list: number[]) => list[Math.floor(Math.random() * list.length)];
  return {
    a: family.id === 'constant' ? pick([-3, -1.5, 1, 2, 4]) : pick([-2, -1, 0.5, 1.5, 2]),
    h: family.id === 'constant' ? 0 : pick([-2, -1, 1, 2]),
    k: family.id === 'constant' ? 0 : pick([-2, -1, 0, 1, 2]),
  };
}

function FamilyBoard({ family, autoPlay }: { family: Family; autoPlay?: boolean }) {
  const { tri } = useSatText();
  const [shape, glide, jump] = useTween<Shape>(family.start);
  const [goal, setGoal] = useState<Shape | null>(null);
  const won = !!goal && matches(family, shape, goal);
  const flat = family.id === 'constant';

  const steps = useMemo<Step[]>(() => {
    const s = family.start;
    if (flat) {
      return [
        { text: family.insight, run: () => glide(s) },
        { text: ['`f(x) = -2` is still flat, only lower.', '`f(x) = -2`: так же плоско, только ниже.', '`f(x) = -2`: сол тегіс, тек төмен.'], run: () => glide({ a: -2 }) },
      ];
    }
    return [
      { text: family.insight, run: () => glide(s) },
      { text: ['Replace x with `x - 2`: it slides right 2. The sign feels backwards.', 'Замени x на `x - 2`: сдвиг вправо на 2. Знак кажется обратным.', 'x орнына `x - 2`: оңға 2-ге жылжиды. Таңбасы кері сияқты.'], run: () => glide({ ...s, h: 2 }) },
      { text: ['Add `1` outside: every point goes up 1.', 'Прибавь `1` снаружи: всё вверх на 1.', 'Сыртынан `1` қос: бәрі 1-ге жоғары.'], run: () => glide({ ...s, h: 2, k: 1 }) },
      { text: ['Multiply by `2`: twice as far from the line `y = k`.', 'Умножь на `2`: вдвое дальше от `y = k`.', '`2`-ге көбейт: `y = k`-дан екі есе алыс.'], run: () => glide({ a: 2, h: 2, k: 1 }) },
      { text: ['A negative `a` flips it over.', 'Отрицательный `a` переворачивает.', 'Теріс `a` төңкереді.'], run: () => glide({ a: -1, h: 2, k: 1 }) },
      { text: ['Now you drag it.', 'Теперь двигай сам.', 'Енді өзің жылжыт.'], run: () => glide(s) },
    ];
  }, [family, flat, glide]);

  const gripX = shape.h + family.grip;
  const keyY = family.key ? shape.a * family.f(family.key.u) + shape.k : 0;

  return (
    <div className="lab-board">
      <div className="lab-stage">
        <Plane
          view={VIEW}
          label={tri(family.name)}
          curves={[
            { id: 'parent', kind: 'parent', f: (x) => valueAt(family, family.start, x), from: family.fromZero ? 0 : undefined },
            ...(goal ? [{ id: 'ghost', kind: 'ghost' as const, f: (x: number) => valueAt(family, goal, x), from: family.fromZero ? goal.h : undefined }] : []),
            { id: 'main', f: (x) => valueAt(family, shape, x), from: family.fromZero ? shape.h : undefined },
          ]}
          vertical={family.vertical ? [shape.h] : []}
          horizontal={family.horizontal?.map((level) => shape.a * level + shape.k)}
          handles={[
            ...(flat ? [] : [{
              id: 'move', kind: 'move' as const, label: tri(L.shift), x: shape.h, y: shape.k,
              onMove: (x: number, y: number) => jump({ h: half(x), k: half(y) }),
            }]),
            {
              id: 'stretch', kind: 'stretch', label: tri(L.stretch), x: gripX, y: valueAt(family, shape, gripX),
              onMove: (_, y) => jump({ a: stretchFor(family, shape, y) }),
            },
          ]}
        >
          {({ sx, sy }) => (
            <g className="lab-notes" aria-hidden="true">
              {family.key && Math.abs(keyY) < 4.6 && Math.abs(shape.h) < 4.5 && (
                <text x={sx(shape.h + family.key.u) + 14} y={sy(keyY) + (shape.a >= 0 ? 34 : -14)}>
                  {tri(family.key.label)} ({+(shape.h + family.key.u).toFixed(1)}, {+keyY.toFixed(1)})
                </text>
              )}
              {family.vertical && <text x={sx(shape.h) + 8} y={sy(-4.4)}>{tri(L.asymptote)} x = {+shape.h.toFixed(1)}</text>}
              {family.horizontal?.map((level) => (
                <text key={level} x={sx(-5.8)} y={sy(shape.a * level + shape.k) - 6}>y = {+(shape.a * level + shape.k).toFixed(1)}</text>
              ))}
            </g>
          )}
        </Plane>
        <p className="lab-hint">{tri(L.dragHint)}</p>
      </div>

      <div className="lab-side">
        <p className="lab-equation" lang="en" data-won={won}><Rich text={`\`${equation(family, shape)}\``} /></p>
        <p className="lab-tag" data-need={family.onSat ? 'know' : 'beyond'}>{tri(family.onSat ? L.onSat : L.beyond)}</p>
        <div className="lab-sliders">
          <Slider symbol="a" label={tri(L.stretch)} value={shape.a} min={-6} max={6} step={0.25} onChange={(a) => jump({ a })} />
          {!flat && <Slider symbol="h" label={tri(L.right)} value={shape.h} min={-5} max={5} step={0.5} onChange={(h) => jump({ h })} />}
          {!flat && <Slider symbol="k" label={tri(L.up)} value={shape.k} min={-4} max={4} step={0.5} onChange={(k) => jump({ k })} />}
        </div>
        <div className="lab-row">
          <button
            type="button"
            className="st-btn st-btn--plain"
            onClick={() => {
              setGoal(newGoal(family));
              glide(family.start, 400);
            }}
          >
            <Ghost aria-hidden="true" />
            {tri(goal ? L.nextGhost : L.challenge)}
          </button>
          <button
            type="button"
            className="st-link"
            onClick={() => {
              setGoal(null);
              glide(family.start, 500);
            }}
          >
            <RotateCcw aria-hidden="true" />
            {tri(L.reset)}
          </button>
        </div>
        {won && <p className="lab-win" role="status">{tri(L.matched)}</p>}
        <Explainer steps={steps} autoPlay={autoPlay} />
      </div>
    </div>
  );
}
