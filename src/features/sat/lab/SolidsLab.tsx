import React, { useId, useMemo, useState } from 'react';
import type { Tri } from '../data/playbook';
import { useSatText } from '../i18n';
import { num } from '../math/kit';
import { Rich } from '../ui/RichText';
import { L } from './copy';
import { SOLIDS, centreOf, outward, type Solid, type SolidId } from './model/solids';
import { add, orbit, project, times, type Camera, type V3 } from './model/space';
import { dragPointer, useTween } from './motion';
import { Explainer, Slider, type Step } from './parts/Explainer';

const SIZE = 360;
const SCALE = 31;

function shade(hex: string, light: number): string {
  const value = parseInt(hex.slice(1), 16);
  const mix = (channel: number) => {
    const c = (value >> channel) & 255;
    return Math.round(light >= 0 ? c + (255 - c) * light : c * (1 + light));
  };
  return `rgb(${mix(16)} ${mix(8)} ${mix(0)})`;
}

const screen = (point: V3, camera: Camera): [number, number] => {
  const [right, up] = project(point, camera);
  return [SIZE / 2 + right * SCALE, SIZE / 2 - up * SCALE];
};

const pathOf = (points: Array<[number, number]>, closed = true) =>
  `${points.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('')}${closed ? 'Z' : ''}`;

function SolidView({ solid, values, camera, fill, showMarks, onTurn }: {
  solid: Solid;
  values: Record<string, number>;
  camera: Camera;
  fill: number;
  showMarks: boolean;
  onTurn: (camera: Camera) => void;
}) {
  const { tri } = useSatText();
  const uid = useId().replace(/:/g, '');
  const mesh = useMemo(() => solid.mesh(values), [solid, values]);
  const normals = useMemo(() => {
    const centre = centreOf(mesh);
    return mesh.faces.map((face) => outward(mesh, face, centre));
  }, [mesh]);

  const flat = mesh.points.map((point) => screen(point, camera));
  const front = normals.map((normal) => project(normal, camera)[2] < 0.001);

  const edges = new Map<string, { a: number; b: number; seen: boolean }>();
  if (mesh.flat) {
    mesh.faces.forEach((face, i) => {
      face.forEach((a, k) => {
        const b = face[(k + 1) % face.length];
        const key = a < b ? `${a}-${b}` : `${b}-${a}`;
        edges.set(key, { a, b, seen: front[i] || !!edges.get(key)?.seen });
      });
    });
  }

  const ys = flat.map(([, y]) => y);
  const bottom = Math.max(...ys);
  const top = Math.min(...ys);
  const water = bottom - (bottom - top) * fill;

  const turn = (event: React.PointerEvent<SVGSVGElement>) => {
    const from = { x: event.clientX, y: event.clientY };
    dragPointer(event, (e) => onTurn(orbit(camera, e.clientX - from.x, e.clientY - from.y)));
  };

  return (
    <svg
      className="lab-3d"
      viewBox={`0 0 ${SIZE} ${SIZE}`}
      role="img"
      aria-label={`${tri(solid.name)}. ${tri(L.rotateHint)}`}
      onPointerDown={turn}
    >
      <defs>
        <clipPath id={`water${uid}`}><rect x="0" y={water} width={SIZE} height={Math.max(0, SIZE - water)} /></clipPath>
      </defs>
      <ellipse className="lab-shadow" cx={SIZE / 2} cy={Math.min(SIZE - 14, bottom + 12)} rx="92" ry="11" />
      {mesh.faces.map((face, i) => {
        if (!front[i]) return null;
        const [nx, ny, nz] = project(normals[i], camera);
        // Light from the upper left, behind the viewer.
        const light = -0.45 * nx + 0.6 * ny - 0.5 * nz;
        const color = shade(solid.color, Math.max(-0.3, Math.min(0.62, light * 0.62)));
        return <path key={i} d={pathOf(face.map((p) => flat[p]))} fill={color} stroke={color} strokeWidth="0.8" strokeLinejoin="round" />;
      })}
      {fill > 0.001 && (
        <g clipPath={`url(#water${uid})`} opacity="0.5">
          {mesh.faces.map((face, i) => front[i] && <path key={i} d={pathOf(face.map((p) => flat[p]))} fill="#0f6fd1" />)}
        </g>
      )}
      <g className="lab-edges">
        {[...edges.values()].map(({ a, b, seen }) => <path key={`${a}-${b}`} data-hidden={!seen} d={pathOf([flat[a], flat[b]], false)} />)}
        {mesh.rings.map((ring, i) => <path key={i} data-ring="true" d={pathOf(ring.map((point) => screen(point, camera)))} />)}
      </g>
      {showMarks && mesh.marks.map(({ from, to, label }, i) => {
        const [x1, y1] = screen(from, camera);
        const [x2, y2] = screen(to, camera);
        const [x, y] = screen(times(add(from, to), 0.5), camera);
        return (
          <g key={`${label}${i}`} className="lab-mark">
            <line x1={x1} y1={y1} x2={x2} y2={y2} />
            <circle cx={x1} cy={y1} r="3.5" />
            <circle cx={x2} cy={y2} r="3.5" />
            <text x={x + 9} y={y - 7}>{label}</text>
          </g>
        );
      })}
    </svg>
  );
}

export function SolidsLab({ initial = 'cylinder', autoPlay, compact }: { initial?: SolidId; autoPlay?: boolean; compact?: boolean }) {
  const { tri } = useSatText();
  const [id, setId] = useState<SolidId>(initial);
  const solid = SOLIDS.find((item) => item.id === id)!;
  return (
    <div className="lab-section">
      {!compact && (
        <div className="lab-picker">
          {SOLIDS.map((item) => (
            <button key={item.id} type="button" aria-pressed={item.id === id} style={{ '--tone': item.color } as React.CSSProperties} onClick={() => setId(item.id)}>
              <i aria-hidden="true" />
              {tri(item.name)}
            </button>
          ))}
        </div>
      )}
      <SolidBoard key={id} solid={solid} autoPlay={autoPlay} />
    </div>
  );
}

function SolidBoard({ solid, autoPlay }: { solid: Solid; autoPlay?: boolean }) {
  const { tri } = useSatText();
  const initial = useMemo(() => Object.fromEntries(solid.dims.map((dim) => [dim.key, dim.initial])) as Record<string, number>, [solid]);
  const [values, glideValues, jumpValues] = useTween(initial);
  const [view, glide, jump] = useTween({ yaw: 0.55, pitch: 0.36, fill: 0 });
  const [marks, setMarks] = useState(true);

  const volume = solid.volume(values);
  const rounded = Object.fromEntries(Object.entries(values).map(([key, value]) => [key, Math.round(value * 100) / 100]));

  const steps = useMemo<Step[]>(() => {
    const doubled = solid.dims[0];
    const factor = solid.volume({ ...initial, [doubled.key]: doubled.initial / 2 }) / solid.volume(initial);
    const list: Step[] = [
      {
        text: solid.idea,
        run: () => {
          setMarks(true);
          glideValues(initial);
          glide({ yaw: 1.5, pitch: 0.45, fill: 0 }, 1800);
        },
      },
      {
        text: ['Fill it up. Volume is how much fits inside.', 'Заполни. Объём это сколько помещается внутри.', 'Толтыр. Көлем — ішіне қанша сиятыны.'] as Tri,
        run: () => glide({ fill: 1 }, 2000),
      },
      { text: [`\`${solid.formula}\``, `\`${solid.formula}\``, `\`${solid.formula}\``] as Tri, run: () => glide({ fill: 0, yaw: 0.55, pitch: 0.36 }, 1400) },
    ];
    const percent = Math.round(factor * 1000) / 10;
    list.push({
      text: [
        `Halve "${doubled.key}" and the volume becomes ${percent}% of what it was. The exponent decides.`,
        `Уменьши «${doubled.key}» вдвое: объём станет ${percent}% прежнего. Решает степень.`,
        `«${doubled.key}» екі есе азайса, көлем ${percent}% болады. Дәреже шешеді.`,
      ],
      run: () => glideValues({ [doubled.key]: doubled.initial / 2 }, 1400),
    });
    return list;
  }, [solid, initial, glide, glideValues]);

  return (
    <div className="lab-board">
      <div className="lab-stage">
        <SolidView solid={solid} values={values} camera={view} fill={view.fill} showMarks={marks} onTurn={(camera) => jump(camera)} />
        <p className="lab-hint">{tri(L.rotateHint)}</p>
      </div>
      <div className="lab-side">
        <p className="lab-equation" lang="en"><Rich text={`\`${solid.formula}\``} /></p>
        <p className="lab-tag" data-need={solid.given ? 'given' : 'know'}>{tri(solid.given ? L.given : L.know)}</p>
        <div className="lab-sliders">
          {solid.dims.map((dim) => (
            <Slider key={dim.key} symbol={dim.key} label={tri(dim.label)} value={values[dim.key]} min={1} max={5} step={0.25} onChange={(value) => jumpValues({ [dim.key]: value })} />
          ))}
          <Slider label={tri(L.rotate)} value={((view.yaw % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)} min={0} max={6.28} step={0.01} onChange={(yaw) => jump({ yaw })} />
        </div>
        <p className="lab-result" lang="en">
          <span>{tri(L.volume)}</span>
          <Rich text={`\`V = ${solid.plug(rounded)} ≈ ${num(Math.round(volume * 100) / 100)}\``} />
        </p>
        <Explainer steps={steps} autoPlay={autoPlay} />
      </div>
    </div>
  );
}
