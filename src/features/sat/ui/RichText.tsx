import React from 'react';

/*
 * Math lives between backticks: `x^{2}`, `\f{top}{bottom}`, `\r{under the root}`.
 * Everything is rendered as React nodes, so question text can never become HTML.
 */

function group(source: string, open: number): [inner: string, next: number] {
  let depth = 0;
  for (let i = open; i < source.length; i++) {
    if (source[i] === '{') depth++;
    if (source[i] === '}' && --depth === 0) return [source.slice(open + 1, i), i + 1];
  }
  return [source.slice(open + 1), source.length];
}

function mathNodes(source: string): React.ReactNode[] {
  const out: React.ReactNode[] = [];
  let plain = '';
  const flush = () => {
    if (!plain) return;
    // Single letters are variables (italic); words such as sin and cos stay upright.
    for (const part of plain.split(/([A-Za-z]+)/)) {
      if (!part) continue;
      const isVariable = /^[A-Za-z]+$/.test(part) && !/^(sin|cos|tan|log|max|min|not|and|all|new|old|sum|arc)$/.test(part) && part.length <= 3;
      out.push(isVariable ? <i key={out.length}>{part}</i> : <span key={out.length}>{part.replace(/-/g, '−')}</span>);
    }
    plain = '';
  };

  for (let i = 0; i < source.length;) {
    if (source.startsWith('\\f{', i)) {
      flush();
      const [top, middle] = group(source, i + 2);
      const [bottom, next] = group(source, middle);
      out.push(
        <span className="st-frac" key={out.length}>
          <span>{mathNodes(top)}</span>
          <span className="st-sr">/</span>
          <span>{mathNodes(bottom)}</span>
        </span>,
      );
      i = next;
    } else if (source.startsWith('\\r{', i)) {
      flush();
      const [inner, next] = group(source, i + 2);
      out.push(
        <span className="st-root" key={out.length}>
          <span className="st-sr">√</span>
          <svg className="st-radical" viewBox="0 0 10 20" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 12.4L2.6 11.2L5.2 19.2L10 .7" vectorEffect="non-scaling-stroke" />
          </svg>
          <span className="st-radicand">{mathNodes(inner)}</span>
        </span>,
      );
      i = next;
    } else if (source.startsWith('^{', i)) {
      flush();
      const [inner, next] = group(source, i + 1);
      out.push(<sup key={out.length}>{mathNodes(inner)}</sup>);
      i = next;
    } else {
      plain += source[i];
      i++;
    }
  }
  flush();
  return out;
}

export const Rich = React.memo(function Rich({ text }: { text: string }) {
  return (
    <>
      {text.split('`').map((part, i) => {
        if (i % 2) return <span className="st-math" key={i}>{mathNodes(part)}</span>;
        // A run of underscores is the blank of a question.
        return part.split(/_{4,}/).map((piece, j) => (
          <React.Fragment key={`${i}-${j}`}>
            {j > 0 && <span className="st-blank" aria-label="blank" />}
            {piece}
          </React.Fragment>
        ));
      })}
    </>
  );
});
