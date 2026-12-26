import React, { useMemo, useRef, useState } from 'react';
import type { Tri } from '../data/playbook';
import { useSatText } from '../i18n';
import { Rich } from '../ui/RichText';
import { L } from './copy';
import { orbit, project, sub, unproject, type Camera, type V3 } from './model/space';
import { VECTOR_TOPICS, type Arrow, type VectorTopic } from './model/vectors';
import { dragPointer, pointIn, useTween } from './motion';
import { Explainer, type Step } from './parts/Explainer';

const WIDTH = 420;
const HEIGHT = 380;
const SCALE = 38;
const CX = WIDTH / 2;
const CY = HEIGHT / 2 + 16;
const REACH = 4;

const screen = (point: V3, camera: Camera): [number, number] => {
  const [right, up] = project(point, camera);
  return [CX + right * SCALE, CY - up * SCALE];
};
const snap = (value: number) => Math.max(-REACH, Math.min(REACH, Math.round(value * 2) / 2));
const same = (text: string): Tri => [text, text, text];

function ArrowShape({ arrow, camera }: { arrow: Arrow; camera: Camera }) {
  const [x1, y1] = screen(arrow.from, camera);
  const [x2, y2] = screen(arrow.to, camera);
  const size = Math.hypot(x2 - x1, y2 - y1);
  if (size < 1.5) return null;
  const ux = (x2 - x1) / size;
  const uy = (y2 - y1) / size;
  const head = Math.min(15, size * 0.45);
  const bx = x2 - ux * head;
  const by = y2 - uy * head;
  return (
    <g className="lab-arrow" data-tone={arrow.tone}>
      <line x1={x1} y1={y1} x2={bx} y2={by} />
      <path d={`M${x2} ${y2}L${bx - uy * head * 0.48} ${by + ux * head * 0.48}L${bx + uy * head * 0.48} ${by - ux * head * 0.48}Z`} />
      <text x={x2 + ux * 22} y={y2 + uy * 24 + 5} textAnchor={ux < -0.3 ? 'end' : ux > 0.3 ? 'start' : 'middle'}>{arrow.label}</text>
    </g>
  );
}

export function VectorsLab() {
  const { tri } = useSatText();
  const [id, setId] = useState(VECTOR_TOPICS[0].id);
  return (
    <div className="lab-section">
      <p className="lab-tag" data-need="beyond">{tri(L.beyond)}</p>
      <div className="lab-picker">
        {VECTOR_TOPICS.map((topic) => (
          <button key={topic.id} type="button" aria-pressed={topic.id === id} style={{ '--tone': topic.color } as React.CSSProperties} onClick={() => setId(topic.id)}>
            <i aria-hidden="true" />
            {tri(topic.name)}
          </button>
        ))}
      </div>
      <VectorBoard key={id} topic={VECTOR_TOPICS.find((topic) => topic.id === id)!} />
    </div>
  );
}

function VectorBoard({ topic }: { topic: VectorTopic }) {
  const { tri } = useSatText();
  const svg = useRef<SVGSVGElement>(null);
  const [camera, glide, jump] = useTween<Camera>({ yaw: 0.5, pitch: 0.34 });
  const [a, setA] = useState<V3>(topic.a);
  const [b, setB] = useState<V3>(topic.b ?? [0, 0, 0]);
  const worked = useMemo(() => topic.work(a, b), [topic, a, b]);

  // Dragging a tip keeps it at the same depth as seen by the viewer.
  const dragTip = (value: V3, set: (next: V3) => void) => (event: React.PointerEvent<SVGGElement>) => {
    const el = svg.current;
    if (!el) return;
    const [sx, sy] = pointIn(el, event.clientX, event.clientY);
    dragPointer(event, (e) => {
      const [x, y] = pointIn(el, e.clientX, e.clientY);
      const move = unproject((x - sx) / SCALE, -(y - sy) / SCALE, camera);
      set([snap(value[0] + move[0]), snap(value[1] + move[1]), snap(value[2] + move[2])]);
    });
  };

  const turn = (event: React.PointerEvent<SVGSVGElement>) => {
    const from = { x: event.clientX, y: event.clientY };
    dragPointer(event, (e) => jump(orbit(camera, e.clientX - from.x, e.clientY - from.y)));
  };

  const steps: Step[] = [
    { text: topic.idea, run: () => glide({ yaw: 1.1, pitch: 0.5 }, 1500) },
    ...worked.lines.map((line, i): Step => ({
      text: same(`\`${line}\``),
      run: () => glide({ yaw: i % 2 ? 0.9 : 0.25, pitch: i % 2 ? 0.6 : 0.3 }, 1500),
    })),
    { text: same(`\`${worked.answer}\``), run: () => glide({ yaw: 0.5, pitch: 0.34 }, 1200) },
  ];

  const tips = [
    { name: topic.names[0], value: a, set: setA, at: a },
    // Torque hangs the force on the end of the lever.
    ...(topic.b ? [{ name: topic.names[1], value: b, set: setB, at: topic.id === 'torque' ? worked.arrows[1].to : b }] : []),
  ];

  return (
    <div className="lab-board" style={{ '--tone': topic.color } as React.CSSProperties}>
      <div className="lab-stage">
        <svg ref={svg} className="lab-3d" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="group" aria-label={tri(topic.name)} onPointerDown={turn}>
          <g className="lab-floor" aria-hidden="true">
            {[-3, -2, -1, 0, 1, 2, 3].map((i) => {
              const [x1, y1] = screen([i, -3, 0], camera);
              const [x2, y2] = screen([i, 3, 0], camera);
              const [x3, y3] = screen([-3, i, 0], camera);
              const [x4, y4] = screen([3, i, 0], camera);
              return <path key={i} d={`M${x1} ${y1}L${x2} ${y2}M${x3} ${y3}L${x4} ${y4}`} />;
            })}
          </g>
          {([['x', [4, 0, 0]], ['y', [0, 4, 0]], ['z', [0, 0, 4]]] as Array<[string, V3]>).map(([name, to]) => (
            <ArrowShape key={name} camera={camera} arrow={{ id: name, from: [0, 0, 0], to, tone: 'aux', label: name }} />
          ))}
          {worked.region && (
            <path className="lab-region" d={`${worked.region.map((point, i) => `${i ? 'L' : 'M'}${screen(point, camera).join(' ')}`).join('')}Z`} />
          )}
          {worked.dashed.map(([from, to], i) => (
            <path key={i} className="lab-dashed" d={`M${screen(from, camera).join(' ')}L${screen(to, camera).join(' ')}`} />
          ))}
          {worked.arrows.map((arrow) => <ArrowShape key={arrow.id} arrow={arrow} camera={camera} />)}
          <circle className="lab-origin" cx={CX} cy={CY} r="4" />
          {tips.map((tip) => {
            const [x, y] = screen(tip.at, camera);
            return (
              <g key={tip.name} className="lab-handle" data-kind="move" transform={`translate(${x} ${y})`} onPointerDown={dragTip(tip.value, tip.set)}>
                <circle className="lab-handle-hit" r="24" />
                <circle className="lab-handle-dot" r="7" />
              </g>
            );
          })}
        </svg>
        <p className="lab-hint">{tri(L.vectorHint)}</p>
      </div>

      <div className="lab-side">
        <div className="lab-worked" lang="en">
          <h4>{tri(L.givenData)}</h4>
          {worked.given.map((line) => <p key={line}><Rich text={`\`${line}\``} /></p>)}
          <h4>{tri(L.solution)}</h4>
          {worked.lines.map((line, i) => <p key={i}><Rich text={`\`${line}\``} /></p>)}
          <p className="lab-answer"><b>{tri(L.answer)}</b> <Rich text={`\`${worked.answer}\``} /></p>
        </div>
        <div className="lab-components">
          {tips.map((tip) => (
            <p key={tip.name}>
              <b>{tip.name}</b>
              {(['x', 'y', 'z'] as const).map((axis, i) => (
                <label key={axis}>
                  {axis}
                  <input
                    type="number"
                    min={-REACH}
                    max={REACH}
                    step={0.5}
                    value={tip.value[i]}
                    onChange={(event) => {
                      const next: V3 = [...tip.value];
                      next[i] = snap(Number(event.target.value) || 0);
                      if (sub(next, tip.value).some(Boolean)) tip.set(next);
                    }}
                  />
                </label>
              ))}
            </p>
          ))}
        </div>
        <Explainer steps={steps} />
      </div>
    </div>
  );
}
