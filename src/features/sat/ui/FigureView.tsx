import React from 'react';
import type { Figure } from '../types';

function Bars({ figure }: { figure: Extract<Figure, { kind: 'bars' }> }) {
  const top = Math.max(...figure.values) * 1.15;
  const width = 360;
  const base = 166;
  const slot = (width - 30) / figure.values.length;
  const summary = `${figure.title}: ${figure.labels.map((label, i) => `${label} ${figure.values[i]} ${figure.unit}`).join(', ')}`;
  return (
    <figure className="st-figure">
      <figcaption>{figure.title}, {figure.unit}</figcaption>
      <svg viewBox={`0 0 ${width} 212`} role="img" aria-label={summary}>
        {figure.values.map((value, i) => {
          const height = (value / top) * 152;
          const x = 20 + i * slot + slot * 0.18;
          const centre = x + slot * 0.32;
          const words = figure.labels[i].split(' ');
          const cut = Math.ceil(words.length / 2);
          const lines = figure.labels[i].length > 9 && words.length > 1 ? [words.slice(0, cut).join(' '), words.slice(cut).join(' ')] : [figure.labels[i]];
          return (
            <g key={figure.labels[i]}>
              <rect className="st-fig-bar" x={x} y={base - height} width={slot * 0.64} height={height} />
              <text x={centre} y={base - height - 5} textAnchor="middle" className="st-fig-value">{value}</text>
              {lines.map((line, k) => <text key={line} x={centre} y={base + 18 + k * 14} textAnchor="middle">{line}</text>)}
            </g>
          );
        })}
        <line className="st-fig-axis" x1="16" y1={base} x2={width - 6} y2={base} />
      </svg>
    </figure>
  );
}

function Scatter({ figure }: { figure: Extract<Figure, { kind: 'scatter' }> }) {
  const maxX = Math.max(...figure.points.map(([x]) => x)) + 1;
  const maxY = Math.max(...figure.points.map(([, y]) => y), figure.line.m * maxX + figure.line.b) * 1.05;
  const px = (x: number) => 34 + (x / maxX) * 306;
  const py = (y: number) => 190 - (y / maxY) * 174;
  return (
    <figure className="st-figure">
      <svg viewBox="0 0 360 224" role="img" aria-label={`Scatterplot with line of best fit y = ${figure.line.m}x + ${figure.line.b}`}>
        <path className="st-fig-axis" d="M34 12V190H346" fill="none" />
        <line className="st-fig-line" x1={px(0)} y1={py(figure.line.b)} x2={px(maxX)} y2={py(figure.line.m * maxX + figure.line.b)} />
        {figure.points.map(([x, y]) => <circle key={x} className="st-fig-dot" cx={px(x)} cy={py(y)} r="4.5" />)}
        {figure.points.map(([x]) => <text key={x} x={px(x)} y="206" textAnchor="middle">{x}</text>)}
        <text x="348" y="194" className="st-fig-value">{figure.xLabel}</text>
        <text x="20" y="18" className="st-fig-value">{figure.yLabel}</text>
      </svg>
    </figure>
  );
}

function Triangle({ figure }: { figure: Extract<Figure, { kind: 'triangle' }> }) {
  return (
    <figure className="st-figure st-figure--small">
      <svg viewBox="0 0 300 206" role="img" aria-label={`Right triangle with legs ${figure.height} and ${figure.base}; hypotenuse ${figure.hyp}`}>
        <path className="st-fig-shape" d="M40 26V166H262Z" />
        <path className="st-fig-axis" d="M40 148H58V166" fill="none" />
        <text className="st-fig-value" x="24" y="100" textAnchor="middle">{figure.height}</text>
        <text className="st-fig-value" x="150" y="188" textAnchor="middle">{figure.base}</text>
        <text className="st-fig-value" x="168" y="86" textAnchor="middle">{figure.hyp}</text>
        <text x="150" y="204" textAnchor="middle">Note: Figure not drawn to scale.</text>
      </svg>
    </figure>
  );
}

function Sector({ figure }: { figure: Extract<Figure, { kind: 'sector' }> }) {
  const radians = (figure.angle * Math.PI) / 180;
  const x = 120 + 88 * Math.cos(radians);
  const y = 110 - 88 * Math.sin(radians);
  return (
    <figure className="st-figure st-figure--small">
      <svg viewBox="0 0 240 220" role="img" aria-label={`Circle of radius ${figure.radius} with a shaded ${figure.angle} degree sector`}>
        <circle className="st-fig-axis" cx="120" cy="110" r="88" fill="none" />
        <path className="st-fig-shape" d={`M120 110H208A88 88 0 ${figure.angle > 180 ? 1 : 0} 0 ${x} ${y}Z`} />
        <text className="st-fig-value" x="164" y="126" textAnchor="middle">{figure.radius}</text>
        <text className="st-fig-value" x={120 + 34 * Math.cos(radians / 2)} y={114 - 34 * Math.sin(radians / 2)} textAnchor="middle">{figure.angle}°</text>
      </svg>
    </figure>
  );
}

export function FigureView({ figure }: { figure: Figure }) {
  switch (figure.kind) {
    case 'bars': return <Bars figure={figure} />;
    case 'scatter': return <Scatter figure={figure} />;
    case 'triangle': return <Triangle figure={figure} />;
    case 'sector': return <Sector figure={figure} />;
    case 'table':
      return (
        <figure className="st-figure">
          {figure.title && <figcaption>{figure.title}</figcaption>}
          <table className="st-table">
            <thead>
              <tr>{figure.head.map((cell, i) => <th key={i} scope="col">{cell}</th>)}</tr>
            </thead>
            <tbody>
              {figure.rows.map((row) => (
                <tr key={row[0]}>
                  <th scope="row">{row[0]}</th>
                  {row.slice(1).map((cell, i) => <td key={i}>{cell}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </figure>
      );
  }
}
