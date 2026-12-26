import React from 'react';
import type { BoardItem } from './types';

export interface PlacedItem {
  item: BoardItem;
  key: string;
  /** Seconds to wait before this piece starts being written; null means it is already on the board. */
  delay: number | null;
  circled: boolean;
}

const GAP = 0.18;

/** How long the chalk takes to write a piece, so longer lines take longer. */
export function writeTime(item: BoardItem) {
  switch (item.kind) {
    case 'table':
      return 0.35 * (item.rows.length + 1);
    case 'bars':
      return 0.25 * item.values.length + 0.3;
    default:
      return Math.min(1.8, 0.3 + item.text.length * 0.035);
  }
}

/** Lays out the current board page: earlier steps stay still, the newest step is written piece by piece. */
export function placeItems(steps: { board?: BoardItem[]; circle?: number }[], fresh: number): { placed: PlacedItem[]; total: number } {
  let clockTime = 0.25;
  const placed: PlacedItem[] = [];
  steps.forEach((step, s) => {
    (step.board ?? []).forEach((item, i) => {
      const animated = s === fresh;
      placed.push({ item, key: `${s}-${i}`, delay: animated ? clockTime : null, circled: step.circle === i });
      if (animated) clockTime += writeTime(item) + GAP;
    });
  });
  return { placed, total: clockTime };
}

const style = (delay: number | null, duration: number) =>
  delay === null ? undefined : ({ '--uc-delay': `${delay}s`, '--uc-dur': `${duration}s` } as React.CSSProperties);

function Circle({ delay }: { delay: number | null }) {
  return (
    <svg className="uc-circle" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" style={style(delay === null ? null : delay, 0.6)}>
      <path d="M8 52 C 6 18, 70 6, 92 34 C 104 62, 64 96, 26 88 C 6 82, 2 64, 14 46" pathLength={1} />
    </svg>
  );
}

function Bars({ item, delay }: { item: Extract<BoardItem, { kind: 'bars' }>; delay: number | null }) {
  const max = Math.max(...item.values);
  return (
    <figure className="uc-bars" role="img" aria-label={item.labels.map((label, i) => `${label}: ${item.values[i]} ${item.unit}`).join(', ')}>
      {item.values.map((value, i) => (
        <div key={item.labels[i]} className="uc-bar-col">
          <span className="uc-bar-track">
            <span className="uc-bar-value uc-fade" style={style(delay === null ? null : delay + 0.25 * i + 0.25, 0.3)}>
              {value}
            </span>
            <span className="uc-bar uc-grow" style={{ height: `${Math.round((value / max) * 120)}px`, ...style(delay === null ? null : delay + 0.25 * i, 0.45) }} />
          </span>
          <span className="uc-bar-label">{item.labels[i]}</span>
        </div>
      ))}
      <figcaption className="uc-bar-unit">{item.unit}</figcaption>
    </figure>
  );
}

function Table({ item, delay }: { item: Extract<BoardItem, { kind: 'table' }>; delay: number | null }) {
  const rowDelay = (row: number) => (delay === null ? null : delay + 0.35 * row);
  return (
    <table className="uc-table">
      <thead>
        <tr className="uc-fade" style={style(rowDelay(0), 0.3)}>
          {item.head.map(cell => (
            <th key={cell}>{cell}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {item.rows.map((row, r) => (
          <tr key={r} className="uc-fade" style={style(rowDelay(r + 1), 0.3)}>
            {row.map((cell, c) => {
              const marked = item.mark?.[0] === r && item.mark?.[1] === c;
              return (
                <td key={c} className={marked ? 'uc-marked' : undefined}>
                  {cell}
                  {marked && <Circle delay={delay === null ? null : delay + writeTime(item)} />}
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Piece({ placed }: { placed: PlacedItem }) {
  const { item, delay, circled } = placed;
  const duration = writeTime(item);
  let body: React.ReactNode;
  if (item.kind === 'table') body = <Table item={item} delay={delay} />;
  else if (item.kind === 'bars') body = <Bars item={item} delay={delay} />;
  else {
    const Tag = item.kind === 'title' ? 'h3' : 'p';
    const tone = item.kind === 'title' ? undefined : item.tone;
    body = (
      <Tag className={`uc-${item.kind} uc-write`} data-tone={tone} style={style(delay, duration)}>
        {item.text}
      </Tag>
    );
  }
  return (
    <div className="uc-piece">
      {body}
      {circled && <Circle delay={delay === null ? null : delay + duration} />}
    </div>
  );
}

/** A school chalkboard. Everything on it is drawn from lesson data by code. */
export const ChalkBoard: React.FC<{ placed: PlacedItem[]; page: number; children?: React.ReactNode }> = ({ placed, page, children }) => (
  <div className="uc-board-frame">
    <div className="uc-board">
      <div key={page} className="uc-board-page" aria-live="polite">
        {placed.map(p => (
          <Piece key={p.key} placed={p} />
        ))}
      </div>
      {children}
    </div>
    <div className="uc-tray" aria-hidden="true">
      <span className="uc-chalk-stick" />
      <span className="uc-chalk-stick uc-chalk-stick--yellow" />
      <span className="uc-sponge" />
    </div>
  </div>
);
