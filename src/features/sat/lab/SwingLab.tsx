import React, { useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { useSatText } from '../i18n';
import { Rich } from '../ui/RichText';
import { L } from './copy';
import { PLANETS, forces, smallAnglePeriod, step, truePeriod, type PendulumState } from './model/pendulum';
import { dragPointer, pointIn, prefersStill, useFrames } from './motion';
import { Explainer, Slider, type Step } from './parts/Explainer';
import { RexHero } from './parts/RexHero';

const PX = 250;
const PY = 34;
const DEG = Math.PI / 180;
const GOAL = 3;
const TOLERANCE = 0.05;
const MAX_ANGLE = 75 * DEG;
const TRACE = 150;

// The rope stays readable on a phone at every length.
const ropePixels = (metres: number) => 96 + metres * 18;
// Half the picture's width: zoomed out just enough for the widest swing, so it holds still while he is dragged.
const halfWidth = (reach: number) => Math.max(PX, (reach + 135) * Math.sin(MAX_ANGLE));

function ForceArrow({ x, y, dx, dy, label, kind, side, half }: { x: number; y: number; dx: number; dy: number; label: string; kind: string; half: number; side?: -1 | 1 }) {
  const size = Math.hypot(dx, dy);
  if (size < 4) return null;
  const ux = dx / size;
  const uy = dy / size;
  const head = Math.min(13, size * 0.5);
  // Arrows along the rope are labelled beside it, away from θ and from the weight.
  const at = side
    ? { x: x + dx * 0.75 - uy * 14 * side, y: y + dy * 0.75 + ux * 14 * side + 4, anchor: -uy * side > 0 ? 'start' as const : 'end' as const }
    : { x: x + dx + ux * 12, y: y + dy + uy * 14 + 4, anchor: ux < -0.3 ? 'end' as const : ux > 0.3 ? 'start' as const : 'middle' as const };
  // Kept inside the picture at the widest swing.
  const room = label.length * 9 + 4;
  return (
    <g className="lab-force" data-kind={kind}>
      <line x1={x} y1={y} x2={x + dx - ux * head} y2={y + dy - uy * head} />
      <path d={`M${x + dx} ${y + dy}l${-ux * head - uy * 6} ${-uy * head + ux * 6}l${uy * 12} ${-ux * 12}Z`} />
      <text x={Math.max(PX - half + (at.anchor === 'end' ? room : 4), Math.min(PX + half - (at.anchor === 'start' ? room : 4), at.x))} y={at.y} textAnchor={at.anchor}>{label}</text>
    </g>
  );
}

export function SwingLab() {
  const { tri } = useSatText();
  const [rope, setRope] = useState(4);
  const [mass, setMass] = useState(60);
  const [planet, setPlanet] = useState<(typeof PLANETS)[number]>(PLANETS[0]);
  const [amplitude, setAmplitude] = useState(34 * DEG);
  const [state, setState] = useState<PendulumState>({ angle: 34 * DEG, speed: 0 });
  const [trace, setTrace] = useState<number[]>([]);
  const [running, setRunning] = useState(() => !prefersStill());
  const [held, setHeld] = useState(false);
  const [showForces, setShowForces] = useState(true);
  const svg = useRef<SVGSVGElement>(null);
  const g = planet.g;

  useFrames(running && !held, (dt) => {
    setState((current) => {
      let next = current;
      for (let i = 0; i < 4; i++) next = step(next, rope, g, dt / 4);
      return next;
    });
    setTrace((list) => [...list.slice(-TRACE + 1), state.angle]);
  });

  const restart = (angle: number) => {
    setAmplitude(Math.abs(angle));
    setState({ angle, speed: 0 });
    setTrace([]);
  };

  const grab = (event: React.PointerEvent<SVGGElement>) => {
    const el = svg.current;
    if (!el) return;
    setHeld(true);
    dragPointer(
      event,
      (e) => {
        const [x, y] = pointIn(el, e.clientX, e.clientY);
        restart(Math.max(-MAX_ANGLE, Math.min(MAX_ANGLE, Math.atan2(x - PX, Math.max(10, y - PY)))));
      },
      () => {
        setHeld(false);
        setRunning(true);
      },
    );
  };

  const reach = ropePixels(rope);
  const half = halfWidth(reach);
  const zoom = half / PX;
  const sin = Math.sin(state.angle);
  const cos = Math.cos(state.angle);
  const x = PX + reach * sin;
  const y = PY + reach * cos;
  // Forces act at the hero's middle, a little below his grip.
  const bx = x + 84 * 0.8 * sin;
  const by = y + 84 * 0.8 * cos;
  const f = forces(state, rope, g, mass);
  const k = 86 / f.weight;
  const formula = smallAnglePeriod(rope, g);
  const real = truePeriod(rope, g, amplitude);
  const solved = Math.abs(formula - GOAL) <= TOLERANCE;

  const steps: Step[] = [
    {
      text: ['Two real forces: weight `mg` down and tension along the rope.', 'Две силы: вес `mg` вниз и натяжение вдоль троса.', 'Екі күш: төмен `mg` және арқан бойымен керілу.'],
      run: () => {
        setShowForces(true);
        restart(40 * DEG);
        setRunning(false);
      },
    },
    { text: ['Split the weight: `mg cos θ` along the rope, `mg sin θ` along the path.', 'Разложи вес: `mg cos θ` вдоль троса, `mg sin θ` по дуге.', 'Салмақты жікте: `mg cos θ` арқанмен, `mg sin θ` доғамен.'] },
    { text: ['Only the second moves him: `ma = -mg sin θ`. Mass cancels.', 'Движет вторая: `ma = -mg sin θ`. Масса сокращается.', 'Қозғайтыны екіншісі: `ma = -mg sin θ`. Масса қысқарады.'], run: () => setRunning(true) },
    { text: ['For a small angle `sin θ ≈ θ = \\f{x}{L}`, so `a = -\\f{g}{L} x`.', 'При малом угле `sin θ ≈ θ = \\f{x}{L}`, значит `a = -\\f{g}{L} x`.', 'Шағын бұрышта `sin θ ≈ θ = \\f{x}{L}`, демек `a = -\\f{g}{L} x`.'], run: () => restart(10 * DEG) },
    { text: ['That is SHM with `ω = \\r{g/L}`.', 'Это гармоническое движение: `ω = \\r{g/L}`.', 'Бұл гармоникалық тербеліс: `ω = \\r{g/L}`.'] },
    { text: ['`T = 2π \\r{\\f{L}{g}}`. Four times the rope, twice the time.', '`T = 2π \\r{\\f{L}{g}}`. Трос вчетверо длиннее, время вдвое больше.', '`T = 2π \\r{\\f{L}{g}}`. Арқан төрт есе ұзын, уақыт екі есе көп.'] },
  ];

  return (
    <div className="lab-section">
      <p className="lab-mission-line" data-done={solved} role="status">{tri(solved ? L.swingDone : L.swingMission)}</p>
      <div className="lab-board">
        <div className="lab-stage lab-swing">
          <svg ref={svg} viewBox={`${PX - half} ${PY - PY * zoom} ${half * 2} ${470 * zoom}`} className="lab-swing-scene" role="group" aria-label={tri(L.swing)}>
            <g className="lab-city" aria-hidden="true">
              <path d="M-400 1200V350h442v-34h38v70h22v-96h46v62h30v848ZM900 1200V332h-436v-44h-50v72h-28v-30h-40v870Z" />
              <path className="lab-ceiling" d="M120 34H380M130 34l16-16M160 34l16-16M190 34l16-16M220 34l16-16M250 34l16-16M280 34l16-16M310 34l16-16M340 34l16-16M370 34l16-16" />
              <line className="lab-dashed" x1={PX} x2={PX} y1={PY} y2={PY + reach + 100} />
              <path className="lab-dashed" d={`M${PX - reach * Math.sin(amplitude)} ${PY + reach * Math.cos(amplitude)}A${reach} ${reach} 0 0 0 ${PX + reach * Math.sin(amplitude)} ${PY + reach * Math.cos(amplitude)}`} />
            </g>
            <line className="lab-swing-rope" x1={PX} y1={PY} x2={x} y2={y} />
            {Math.abs(state.angle) > 0.2 && (
              <g className="lab-angle">
                <path d={`M${PX} ${PY + 58}A58 58 0 0 ${state.angle > 0 ? 0 : 1} ${PX + 58 * sin} ${PY + 58 * cos}`} />
                <text x={PX + 78 * Math.sin(state.angle / 2)} y={PY + 80} textAnchor="middle">θ</text>
              </g>
            )}
            <g className="lab-grab" transform={`translate(${x} ${y}) rotate(${-state.angle / DEG})`} onPointerDown={grab}>
              <RexHero pose="swing" scale={0.8} lean={state.speed} />
              <rect className="lab-handle-hit" x="-50" y="-10" width="100" height="130" />
            </g>
            {showForces && (
              <g className="lab-forces">
                <ForceArrow kind="weight" half={half} x={bx} y={by} dx={0} dy={f.weight * k} label="mg" />
                <ForceArrow kind="radial" half={half} x={bx} y={by} dx={f.radial * k * sin} dy={f.radial * k * cos} label="mg cos θ" side={sin < 0 ? 1 : -1} />
                <ForceArrow kind="along" half={half} x={bx} y={by} dx={-f.along * k * cos} dy={f.along * k * sin} label="mg sin θ" side={Math.abs(sin) > 0.75 ? (sin > 0 ? 1 : -1) : undefined} />
                <ForceArrow kind="tension" half={half} x={x} y={y} dx={-Math.min(f.tension * k, reach * 0.7) * sin} dy={-Math.min(f.tension * k, reach * 0.7) * cos} label="Tension" side={sin < 0 ? -1 : 1} />
              </g>
            )}
          </svg>
          <svg className="lab-trace" viewBox={`0 0 ${TRACE} 50`} preserveAspectRatio="none" aria-hidden="true">
            <line x1="0" x2={TRACE} y1="25" y2="25" />
            <path d={trace.map((angle, i) => `${i ? 'L' : 'M'}${i} ${(25 - (angle / MAX_ANGLE) * 23).toFixed(1)}`).join('')} />
          </svg>
          <p className="lab-hint">{tri(L.grabHero)}</p>
        </div>

        <div className="lab-side">
          <p className="lab-equation" lang="en"><Rich text={'`T = 2π \\r{\\f{L}{g}}`'} /></p>
          <div className="lab-periods">
            <p><span>{tri(L.formulaPeriod)}</span><b>{formula.toFixed(2)} s</b></p>
            <p><span>{tri(L.realPeriod)}, {Math.round(amplitude / DEG)}°</span><b>{real.toFixed(2)} s</b></p>
          </div>
          <div className="lab-sliders">
            <Slider symbol="L" label={tri(L.ropeLength)} value={rope} min={0.5} max={10} step={0.05} unit="m" onChange={setRope} />
            <Slider symbol="θ" label={tri(L.release)} value={Math.round(amplitude / DEG)} min={2} max={75} step={1} unit="°" onChange={(value) => restart(value * DEG)} />
            <Slider symbol="m" label={tri(L.mass)} value={mass} min={20} max={120} step={5} unit="kg" onChange={setMass} />
          </div>
          <div className="lab-picker lab-picker--small">
            {PLANETS.map((item) => (
              <button key={item.id} type="button" aria-pressed={item.id === planet.id} onClick={() => setPlanet(item)}>{tri([...item.name])}</button>
            ))}
          </div>
          <div className="lab-row">
            <button type="button" className="st-link" onClick={() => setRunning(!running)}>
              {running ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
              {tri(running ? L.pause : L.play)}
            </button>
            <label className="lab-check">
              <input type="checkbox" checked={showForces} onChange={(event) => setShowForces(event.target.checked)} />
              {tri(L.forces)}
            </label>
          </div>
          <p className="lab-tag" data-need="beyond">{tri(L.beyond)}</p>
          <Explainer steps={steps} />
        </div>
      </div>
    </div>
  );
}
