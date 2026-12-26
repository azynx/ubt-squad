import React, { useRef, useState } from 'react';
import { useSatText } from '../i18n';
import { num } from '../math/kit';
import { Rich } from '../ui/RichText';
import { L } from './copy';
import { FORMULA_GROUPS, IDENTITIES, type Need } from './model/formulas';
import { dragPointer, pointIn, useTween } from './motion';
import { Explainer, Slider, type Step } from './parts/Explainer';

const NEED: Record<Need, 'given' | 'know' | 'beyond'> = { given: 'given', know: 'know', beyond: 'beyond' };
const SIDE = 300;
const GAP = 22;

/** (a + b)² as a square cut into four pieces. */
export function SquareProof({ autoPlay }: { autoPlay?: boolean }) {
  const { tri } = useSatText();
  const [v, glide, jump] = useTween({ a: 4, b: 3, split: 0 });
  const svg = useRef<SVGSVGElement>(null);
  const cut = (v.a / (v.a + v.b)) * SIDE;
  const rest = SIDE - cut;
  const gap = v.split * GAP;

  const pieces = [
    { id: 'aa', x: 0, y: 0, w: cut, h: cut, label: 'a²', value: v.a * v.a },
    { id: 'ab', x: cut + gap, y: 0, w: rest, h: cut, label: 'ab', value: v.a * v.b },
    { id: 'ba', x: 0, y: cut + gap, w: cut, h: rest, label: 'ab', value: v.a * v.b },
    { id: 'bb', x: cut + gap, y: cut + gap, w: rest, h: rest, label: 'b²', value: v.b * v.b },
  ];

  const drag = (event: React.PointerEvent<SVGGElement>) => {
    const el = svg.current;
    if (!el) return;
    const total = v.a + v.b;
    dragPointer(event, (e) => {
      const [x] = pointIn(el, e.clientX, e.clientY);
      const a = Math.max(1, Math.min(total - 1, Math.round((x / SIDE) * total * 2) / 2));
      jump({ a, b: total - a });
    });
  };

  const steps: Step[] = [
    { text: ['A square with side `a + b`.', 'Квадрат со стороной `a + b`.', 'Қабырғасы `a + b` шаршы.'], run: () => glide({ a: 4, b: 3, split: 0 }) },
    { text: ['Cut it: one `a^{2}`, one `b^{2}`, two rectangles `ab`.', 'Разрежь: `a^{2}`, `b^{2}` и два прямоугольника `ab`.', 'Кес: `a^{2}`, `b^{2}` және екі `ab` тіктөртбұрыш.'], run: () => glide({ split: 1 }) },
    { text: ['So `(a + b)^{2} = a^{2} + 2ab + b^{2}`. The middle term is real area.', 'Значит `(a + b)^{2} = a^{2} + 2ab + b^{2}`. Средний член это площадь.', 'Демек `(a + b)^{2} = a^{2} + 2ab + b^{2}`. Ортаңғы мүше — аудан.'], run: () => glide({ split: 0 }) },
  ];

  return (
    <div className="lab-board">
      <div className="lab-stage">
        <svg ref={svg} className="lab-square" viewBox={`-14 -14 ${SIDE + GAP + 28} ${SIDE + GAP + 28}`} role="group" aria-label={tri(L.squareHint)}>
          {pieces.map((piece) => (
            <g key={piece.id} className="lab-piece" data-piece={piece.label === 'ab' ? 'ab' : piece.id}>
              <rect x={piece.x} y={piece.y} width={piece.w} height={piece.h} />
              {piece.w > 38 && piece.h > 30 && (
                <text x={piece.x + piece.w / 2} y={piece.y + piece.h / 2} textAnchor="middle">
                  <tspan>{piece.label}</tspan>
                  {piece.w > 54 && piece.h > 48 && <tspan x={piece.x + piece.w / 2} dy="21">{num(Math.round(piece.value * 100) / 100)}</tspan>}
                </text>
              )}
            </g>
          ))}
          <g className="lab-handle" data-kind="move" transform={`translate(${cut + gap / 2} ${cut + gap / 2})`} onPointerDown={drag}>
            <circle className="lab-handle-hit" r="26" />
            <circle className="lab-handle-dot" r="10" />
          </g>
        </svg>
        <p className="lab-hint">{tri(L.squareHint)}</p>
      </div>
      <div className="lab-side">
        <p className="lab-equation" lang="en"><Rich text="`(a + b)^{2} = a^{2} + 2ab + b^{2}`" /></p>
        <div className="lab-sliders">
          <Slider symbol="a" label="" value={v.a} min={1} max={8} step={0.5} onChange={(a) => jump({ a })} />
          <Slider symbol="b" label="" value={v.b} min={1} max={8} step={0.5} onChange={(b) => jump({ b })} />
        </div>
        <Explainer steps={steps} autoPlay={autoPlay} />
      </div>
    </div>
  );
}

export function FormulasLab() {
  const { tri } = useSatText();
  const [query, setQuery] = useState('');
  const [testing, setTesting] = useState(false);
  const [open, setOpen] = useState<string[]>([]);
  const [abc, setAbc] = useState({ a: 3, b: 2, c: 1 });

  const needle = query.trim().toLowerCase();
  const groups = FORMULA_GROUPS.map((group) => ({
    ...group,
    items: needle && !group.title.some((text) => text.toLowerCase().includes(needle))
      ? group.items.filter((item) => item.name.some((text) => text.toLowerCase().includes(needle)))
      : group.items,
  })).filter((group) => group.items.length);

  return (
    <div className="lab-section">
      <div className="lab-sheet-tools">
        <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={tri(L.search)} aria-label={tri(L.search)} />
        <label className="lab-check">
          <input
            type="checkbox"
            checked={testing}
            onChange={(event) => {
              setTesting(event.target.checked);
              setOpen([]);
            }}
          />
          {tri(L.selfTest)}
        </label>
      </div>

      <div className="lab-cheat">
        {groups.map((group) => (
          <section key={group.id} style={{ '--tone': group.color } as React.CSSProperties}>
            <h4>{tri(group.title)}</h4>
            <dl>
              {group.items.map((item) => {
                const key = `${group.id}:${item.tex}`;
                const hidden = testing && !open.includes(key);
                return (
                  <div key={key}>
                    <dt>
                      {tri(item.name)}
                      <small data-need={item.need}>{tri(L[NEED[item.need]])}</small>
                    </dt>
                    <dd lang="en">
                      {hidden
                        ? <button type="button" className="lab-reveal" onClick={() => setOpen([...open, key])}>{tri(L.reveal)}</button>
                        : <Rich text={`\`${item.tex}\``} />}
                    </dd>
                  </div>
                );
              })}
            </dl>
          </section>
        ))}
      </div>

      <SquareProof />

      <h3>{tri(L.identities)}</h3>
      <div className="lab-sliders lab-sliders--three">
        {(['a', 'b', 'c'] as const).map((key) => (
          <Slider key={key} symbol={key} label="" value={abc[key]} min={-5} max={5} step={1} onChange={(value) => setAbc({ ...abc, [key]: value })} />
        ))}
      </div>
      <ul className="lab-identities" lang="en">
        {IDENTITIES.map((identity, i) => (
          <li key={i} data-need={identity.need}>
            <p>
              <span><Rich text={`\`${identity.left}\``} /></span>
              {' = '}
              <Rich text={`\`${identity.right}\``} />
            </p>
            <output>{num(identity.l(abc.a, abc.b, abc.c))} = {num(identity.r(abc.a, abc.b, abc.c))}</output>
          </li>
        ))}
      </ul>
    </div>
  );
}
