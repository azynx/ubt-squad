import React from 'react';
import { BrandGlyph } from '../../components/shell/BrandMark';
import { LIBRARY_AUTHOR, type BookId } from './books';

/** A ram's-horn (қошқар мүйіз) corner, the oldest ornament on Kazakh felt and silver. */
function HornCorner({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 40 40" aria-hidden="true">
      <path d="M4 36 C4 18 12 6 26 6 C34 6 36 14 30 17 C25 19 22 14 26 12" />
      <path d="M4 36 C12 30 18 26 18 20 C18 15 13 14 12 18" />
    </svg>
  );
}

function HistoryArt() {
  return (
    <>
      <HornCorner className="lb-horn lb-horn-tl" />
      <HornCorner className="lb-horn lb-horn-tr" />
      <figure className="lb-stamp">
        <img src="/history-media/kerey-reconstruction-480.webp" alt="Керей хан, AI-реконструкция" loading="lazy" decoding="async" />
        <figcaption>
          Керей хан
          <small>AI-реконструкция</small>
        </figcaption>
      </figure>
    </>
  );
}

function MathArt() {
  return (
    <svg className="lb-math-art" viewBox="0 0 120 90" aria-hidden="true">
      <path className="lb-axis" d="M10 80 H112 M14 84 V8" />
      <path className="lb-curve" d="M14 78 C50 76 70 66 84 46 C92 34 98 22 104 10" />
      <circle className="lb-dot" cx="84" cy="46" r="4" />
      <g className="lb-sticker-pink">
        <circle cx="34" cy="28" r="15" />
        <text x="34" y="33" textAnchor="middle">%</text>
      </g>
      <path className="lb-tri" d="M62 22 L76 22 L69 10 Z" />
    </svg>
  );
}

function ReadingArt() {
  return (
    <svg className="lb-read-art" viewBox="0 0 120 90" aria-hidden="true">
      <text className="lb-quote" x="2" y="62">“</text>
      <rect className="lb-line" x="42" y="18" width="70" height="6" rx="3" />
      <rect className="lb-mark" x="40" y="31" width="58" height="10" rx="2" />
      <rect className="lb-line" x="42" y="33" width="54" height="6" rx="3" />
      <rect className="lb-line" x="42" y="48" width="66" height="6" rx="3" />
      <rect className="lb-line" x="42" y="63" width="40" height="6" rx="3" />
      <path className="lb-underline" d="M42 76 C60 72 82 80 108 74" />
    </svg>
  );
}

const ART: Record<BookId, () => React.ReactElement> = {
  history: HistoryArt,
  math_literacy: MathArt,
  reading_literacy: ReadingArt,
};

/** A face-out hardcover. The same cover is used on the shelf and when the book opens. */
export function BookCover({ id, title }: { id: BookId; title: string }) {
  const Art = ART[id];
  return (
    <div className="lb-cover" data-book={id}>
      <div className="lb-cover-body">
        <div className="lb-cover-art">
          <Art />
        </div>
        <h3 className="lb-cover-title">{title}</h3>
        <div className="lb-cover-foot">
          <span className="lb-cover-author">{LIBRARY_AUTHOR}</span>
          <span className="lb-cover-brand">
            <BrandGlyph size={12} />
            ҰБТ SQUAD
          </span>
        </div>
      </div>
    </div>
  );
}
