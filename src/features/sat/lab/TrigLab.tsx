import React, { useRef, useState } from 'react';
import { useSatText } from '../i18n';
import { Rich } from '../ui/RichText';
import { L } from './copy';
import { dragPointer, pointIn, useTween } from './motion';
import { Explainer, type Step } from './parts/Explainer';

/** Thumb to little finger: the same order as the angles. */
export const HAND = [
  { angle: 0, sin: '0', cos: '1', tan: '0', x: 106, y: 262, turn: -58, length: 104 },
  { angle: 30, sin: '\\f{1}{2}', cos: '\\f{\\r{3}}{2}', tan: '\\f{1}{\\r{3}}', x: 134, y: 200, turn: -15, length: 128 },
  { angle: 45, sin: '\\f{\\r{2}}{2}', cos: '\\f{\\r{2}}{2}', tan: '1', x: 176, y: 188, turn: -2, length: 142 },
  { angle: 60, sin: '\\f{\\r{3}}{2}', cos: '\\f{1}{2}', tan: '\\r{3}', x: 218, y: 198, turn: 11, length: 126 },
  { angle: 90, sin: '1', cos: '0', tan: 'not defined', x: 252, y: 222, turn: 27, length: 98 },
] as const;

const R = 128;
const CENTRE = 170;
const FINGER = 38;

function Hand({ picked, onPick }: { picked: number; onPick: (index: number) => void }) {
  return (
    <svg className="lab-hand" viewBox="-18 0 378 400" role="group" aria-label="0°, 30°, 45°, 60°, 90°">
      <path className="lab-palm" d="M104 246C108 208 130 194 176 188C226 182 258 204 266 236C276 280 262 318 240 344L240 396H138L136 352C112 332 98 286 104 246Z" />
      {HAND.map((finger, i) => {
        const folded = picked === i;
        // Fingers before the folded one count for sine, the ones after it for cosine.
        const side = picked < 0 ? undefined : i < picked ? 'sin' : i > picked ? 'cos' : 'folded';
        const size = folded ? 42 : finger.length;
        return (
          <g key={finger.angle} transform={`translate(${finger.x} ${finger.y}) rotate(${finger.turn})`}>
            <g
              className="lab-finger"
              data-side={side}
              role="button"
              tabIndex={0}
              aria-pressed={folded}
              aria-label={`${finger.angle}°`}
              onClick={() => onPick(i)}
              onKeyDown={(event) => {
                if (event.key !== 'Enter' && event.key !== ' ') return;
                event.preventDefault();
                onPick(i);
              }}
            >
              <rect x={-FINGER / 2} y={-size} width={FINGER} height={size + 18} rx={FINGER / 2} />
              {!folded && <path d={`M-10 ${-size * 0.48}Q0 ${-size * 0.48 + 5} 10 ${-size * 0.48}`} />}
              <text y={-size - 12} textAnchor="middle" transform={`rotate(${-finger.turn} 0 ${-size - 16})`}>{finger.angle}°</text>
            </g>
          </g>
        );
      })}
    </svg>
  );
}

export function TrigLab({ autoPlay }: { autoPlay?: boolean }) {
  const { tri } = useSatText();
  const [view, glide, jump] = useTween({ angle: 30 });
  const [picked, setPicked] = useState(1);
  const svg = useRef<SVGSVGElement>(null);

  const radians = (view.angle * Math.PI) / 180;
  const cos = Math.cos(radians);
  const sin = Math.sin(radians);
  const px = CENTRE + R * cos;
  const py = CENTRE - R * sin;
  const row = picked >= 0 ? HAND[picked] : null;

  const choose = (index: number) => {
    setPicked(index);
    glide({ angle: HAND[index].angle }, 700);
  };

  const drag = (event: React.PointerEvent<SVGGElement>) => {
    const el = svg.current;
    if (!el) return;
    dragPointer(event, (e) => {
      const [x, y] = pointIn(el, e.clientX, e.clientY);
      let angle = ((Math.atan2(CENTRE - y, x - CENTRE) * 180) / Math.PI + 360) % 360;
      if (angle > 357) angle = 0;
      const near = HAND.findIndex((finger) => Math.abs(finger.angle - angle) < 2.5);
      setPicked(near);
      jump({ angle: near >= 0 ? HAND[near].angle : angle });
    });
  };

  const steps: Step[] = [
    { text: ['Thumb is 0°, little finger is 90°.', 'Большой палец 0°, мизинец 90°.', 'Бас бармақ 0°, шынашақ 90°.'], run: () => choose(0) },
    { text: ['Fold 30°. One finger is on the thumb side: `n = 1`.', 'Загни 30°. Со стороны большого один палец: `n = 1`.', '30°-ты бүк. Бас бармақ жағында бір саусақ: `n = 1`.'], run: () => choose(1) },
    { text: ['`sin θ = \\f{\\r{n}}{2}`, so `sin 30° = \\f{1}{2}`.', '`sin θ = \\f{\\r{n}}{2}`, значит `sin 30° = \\f{1}{2}`.', '`sin θ = \\f{\\r{n}}{2}`, демек `sin 30° = \\f{1}{2}`.'] },
    { text: ['For cosine count the other side: 3 fingers, `\\f{\\r{3}}{2}`.', 'Для косинуса другая сторона: 3 пальца, `\\f{\\r{3}}{2}`.', 'Косинус үшін екінші жақ: 3 саусақ, `\\f{\\r{3}}{2}`.'] },
    { text: ['So sin 30° = cos 60°. The SAT asks exactly this.', 'Поэтому sin 30° = cos 60°. SAT спрашивает именно это.', 'Сондықтан sin 30° = cos 60°. SAT дәл осыны сұрайды.'], run: () => choose(3) },
  ];

  return (
    <div className="lab-board">
      <div className="lab-stage lab-trig">
        <div>
          <Hand picked={picked} onPick={choose} />
          <p className="lab-hint">{tri(L.foldHint)}</p>
        </div>
        <div>
          <svg ref={svg} className="lab-circle" viewBox="0 0 340 340" role="group" aria-label={tri(L.circleHint)}>
            <circle className="lab-circle-line" cx={CENTRE} cy={CENTRE} r={R} />
            <path className="lab-circle-axis" d={`M14 ${CENTRE}H326M${CENTRE} 14V326`} />
            <path className="lab-circle-fill" d={`M${CENTRE} ${CENTRE}H${px}V${py}Z`} />
            <path className="lab-circle-cos" d={`M${CENTRE} ${CENTRE}H${px}`} />
            <path className="lab-circle-sin" d={`M${px} ${CENTRE}V${py}`} />
            <path className="lab-circle-r" d={`M${CENTRE} ${CENTRE}L${px} ${py}`} />
            {view.angle > 1 && (
              <path className="lab-circle-arc" d={`M${CENTRE + 30} ${CENTRE}A30 30 0 ${view.angle > 180 ? 1 : 0} 0 ${CENTRE + 30 * cos} ${CENTRE - 30 * sin}`} />
            )}
            <text x={(CENTRE + px) / 2} y={CENTRE + (sin >= 0 ? 18 : -9)} textAnchor="middle">cos</text>
            <text x={px + (cos >= 0 ? 8 : -8)} y={(CENTRE + py) / 2} textAnchor={cos >= 0 ? 'start' : 'end'}>sin</text>
            <g
              className="lab-handle"
              data-kind="move"
              tabIndex={0}
              role="slider"
              aria-label="θ"
              aria-valuemin={0}
              aria-valuemax={359}
              aria-valuenow={Math.round(view.angle)}
              transform={`translate(${px} ${py})`}
              onPointerDown={drag}
              onKeyDown={(event) => {
                const move = { ArrowLeft: 5, ArrowUp: 5, ArrowRight: -5, ArrowDown: -5 }[event.key];
                if (!move) return;
                event.preventDefault();
                const angle = (Math.round(view.angle + move) + 360) % 360;
                setPicked(HAND.findIndex((finger) => finger.angle === angle));
                jump({ angle });
              }}
            >
              <circle className="lab-handle-hit" r="26" />
              <circle className="lab-handle-dot" r="10" />
            </g>
          </svg>
          <p className="lab-hint">{tri(L.circleHint)}</p>
        </div>
      </div>

      <div className="lab-side">
        <p className="lab-equation">θ = {Math.round(view.angle)}°</p>
        <dl className="lab-values" lang="en">
          {([
            ['sin', row?.sin, sin],
            ['cos', row?.cos, cos],
            ['tan', row?.tan, Math.abs(cos) < 1e-9 ? NaN : sin / cos],
          ] as const).map(([name, exact, value]) => (
            <div key={name} data-fn={name}>
              <dt>{name}</dt>
              <dd>
                {exact === 'not defined'
                  ? exact
                  : <Rich text={`\`${exact ?? (Number.isFinite(value) ? String(Math.round(value * 1000) / 1000) : '∞')}\``} />}
              </dd>
            </div>
          ))}
        </dl>
        <Explainer steps={steps} autoPlay={autoPlay} />
      </div>
    </div>
  );
}
