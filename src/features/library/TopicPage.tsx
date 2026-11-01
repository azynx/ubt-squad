import React, { useId, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Lightbulb, X } from 'lucide-react';
import base from '../historySources/batchBCMapBase.json';
import { AnimatePresence, Burst, m, useReducedMotion } from '../../design/motion/Motion';
import { BrandGlyph } from '../../components/shell/BrandMark';
import type { BookEntry, BookId } from './books';
import { chronicleFor } from './content';
import type { MapPoint, Task, TopicContent } from './content/types';
import { EraMap } from './EraMap';
import { Highlights } from './Highlights';

/** Every page carries the SQUAD mark and its page number, like a printed book. */
export function PageFoot({ page }: { page: number | string }) {
  return (
    <footer className="lb-page-foot">
      <span className="lb-page-brand">
        <BrandGlyph size={14} />
        ҰБТ SQUAD
      </span>
      <span className="lb-page-num">{page}</span>
    </footer>
  );
}

/** Today's landmarks so a student can tell where the numbered places are. */
const LANDMARKS: { label: string; lon: number; lat: number; kind: 'city' | 'water' }[] = [
  { label: 'Астана', lon: 71.43, lat: 51.13, kind: 'city' },
  { label: 'Алматы', lon: 76.95, lat: 43.24, kind: 'city' },
  { label: 'Ташкент', lon: 69.24, lat: 41.3, kind: 'city' },
  { label: 'Каспий', lon: 50.6, lat: 42.4, kind: 'water' },
  { label: 'Балқаш', lon: 74.6, lat: 46.5, kind: 'water' },
];

/**
 * Orientation map on paper: modern coastlines (Natural Earth) with numbered
 * places. Dashed rings are approximate areas, never historical borders.
 */
function LibraryMap({ title, points }: { title: string; points: MapPoint[] }) {
  const [selected, setSelected] = useState<number | null>(null);
  const clip = useId().replace(/:/g, '');
  const west = Math.floor(Math.min(...points.map(p => p.lon)) - 6);
  const east = Math.ceil(Math.max(...points.map(p => p.lon)) + 6);
  const south = Math.floor(Math.min(...points.map(p => p.lat)) - 4);
  const north = Math.ceil(Math.max(...points.map(p => p.lat)) + 4);
  const x = (lon: number) => ((lon - west) / (east - west)) * 600;
  const y = (lat: number) => 300 - ((lat - south) / (north - south)) * 300;
  const path = (rings: number[][][]) => rings.map(r => r.map(([lon, lat], i) => `${i ? 'L' : 'M'}${x(lon).toFixed(1)},${y(lat).toFixed(1)}`).join(' ') + ' Z').join(' ');

  return (
    <figure className="lb-map">
      <figcaption>{title}</figcaption>
      <svg viewBox="0 0 600 300" role="img" aria-label={`${title}: солтүстік жоғарыда, тарихи шекаралар көрсетілмеген`}>
        <defs>
          <clipPath id={clip}>
            <rect width="600" height="300" />
          </clipPath>
        </defs>
        <rect width="600" height="300" className="lb-map-water" />
        <g clipPath={`url(#${clip})`}>
          {base.land.map((rings, i) => (
            <path key={`l${i}`} d={path(rings as number[][][])} className="lb-map-land" fillRule="evenodd" />
          ))}
          {base.lakes.map((rings, i) => (
            <path key={`w${i}`} d={path(rings as number[][][])} className="lb-map-water" fillRule="evenodd" />
          ))}
        </g>
        {LANDMARKS.filter(l => l.lon > west && l.lon < east && l.lat > south && l.lat < north).map(l => (
          <g key={l.label} className="lb-map-landmark" data-kind={l.kind}>
            {l.kind === 'city' && <rect x={x(l.lon) - 3} y={y(l.lat) - 3} width="6" height="6" />}
            <text x={x(l.lon) + (l.kind === 'city' ? 7 : 0)} y={y(l.lat) + 4}>
              {l.label}
            </text>
          </g>
        ))}
        {points.map((p, i) => (
          <g key={p.label} className="lb-map-pin" data-on={selected === i} onClick={() => setSelected(selected === i ? null : i)}>
            {p.precision === 'region' && <circle cx={x(p.lon)} cy={y(p.lat)} r="26" className="lb-map-area" />}
            <circle cx={x(p.lon)} cy={y(p.lat)} r="11" className="lb-map-dot" />
            <text x={x(p.lon)} y={y(p.lat) + 4}>{i + 1}</text>
          </g>
        ))}
        <text x="584" y="22" className="lb-map-north">С ↑</text>
      </svg>
      <ol className="lb-map-key">
        {points.map((p, i) => (
          <li key={p.label}>
            <button type="button" aria-pressed={selected === i} onClick={() => setSelected(selected === i ? null : i)}>
              <b>{i + 1}</b>
              {p.label}
            </button>
          </li>
        ))}
      </ol>
      <p className="lb-map-note">Сұлба карта: қазіргі жағалаулар мен қалалар бағдар үшін, орындар жуық. Үзік шеңбер — аймақ, шекара емес.</p>
    </figure>
  );
}

function Timeline({ items }: { items: TopicContent['timeline'] }) {
  return (
    <ol className="lb-timeline" aria-label="Уақыт сызығы">
      {items.map(item => (
        <li key={item.when + item.what}>
          <span className="lb-tl-when">{item.when}</span>
          <span className="lb-tl-what">{item.what}</span>
        </li>
      ))}
    </ol>
  );
}

function Photos({ photos }: { photos: NonNullable<TopicContent['photos']> }) {
  return (
    <div className="lb-photos">
      {photos.map((photo, i) => (
        <figure key={photo.src} className="lb-photo" style={{ rotate: `${[-2, 1.5, -1][i % 3]}deg` }}>
          <img src={photo.src} alt={photo.caption} loading="lazy" decoding="async" />
          <figcaption>
            <strong>{photo.caption}</strong>
            {photo.note && <span>{photo.note}</span>}
            <a href={photo.sourceUrl} target="_blank" rel="noreferrer">
              {photo.credit}
            </a>
          </figcaption>
        </figure>
      ))}
    </div>
  );
}

const LEVEL_NAMES = { A: 'Таны', B: 'Қолдан', C: 'Ойлан' } as const;
type Level = keyof typeof LEVEL_NAMES;

function TaskCard({ task, index }: { task: Task; index: number }) {
  const reduce = useReducedMotion();
  const [picked, setPicked] = useState<number | null>(null);
  const done = picked !== null;
  const right = picked === task.answer;
  return (
    <li className="lb-task">
      <p className="lb-task-q">
        <span>{index + 1}.</span> {task.question}
      </p>
      <div className="lb-task-options">
        {task.options.map((option, i) => {
          const state = !done ? 'idle' : i === task.answer ? 'right' : i === picked ? 'wrong' : 'dim';
          return (
            <button key={option} type="button" className="lb-option" data-state={state} disabled={done} onClick={() => setPicked(i)}>
              <span className="lb-option-key">{'ABCD'[i]}</span>
              <span>{option}</span>
              {state === 'right' && <Check size={16} strokeWidth={3} />}
              {state === 'wrong' && <X size={16} strokeWidth={3} />}
              {state === 'right' && right && <Burst fire={reduce ? false : 1} count={10} />}
            </button>
          );
        })}
      </div>
      <AnimatePresence>
        {done && (
          <m.p
            className="lb-task-explain"
            data-tone={right ? 'right' : 'wrong'}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <strong>{right ? 'Дұрыс!' : 'Қате.'}</strong> {task.explain}
          </m.p>
        )}
      </AnimatePresence>
    </li>
  );
}

function TaskDeck({ tasks }: { tasks: TopicContent['tasks'] }) {
  const [level, setLevel] = useState<Level>('A');
  return (
    <section className="lb-tasks" aria-labelledby="lb-tasks-head">
      <h3 id="lb-tasks-head">Тапсырмалар</h3>
      <div className="lb-levels-tabs" role="tablist" aria-label="Деңгей">
        {(Object.keys(LEVEL_NAMES) as Level[]).map(l => (
          <button key={l} type="button" role="tab" aria-selected={level === l} data-level={l} onClick={() => setLevel(l)}>
            <b>{l}</b>
            {LEVEL_NAMES[l]}
          </button>
        ))}
      </div>
      <ol className="lb-task-list" key={level}>
        {tasks[level].map((task, i) => (
          <TaskCard key={task.question} task={task} index={i} />
        ))}
      </ol>
    </section>
  );
}

/** A written topic page: plain words, book words, timeline, map, photos, a fun fact and A/B/C tasks. */
/** Short label for the entry a page turn leads to. */
const entryLabel = (entry: BookEntry) => (entry.kind === 'comic' ? `Комикс: ${entry.title}` : `§${entry.number} ${entry.title}`);

export function TopicPage({ bookId, entry, content, prev, next, onOpen, onBack }: { bookId: BookId; entry: BookEntry; content: TopicContent; prev?: BookEntry; next?: BookEntry; onOpen: (entry: BookEntry) => void; onBack: () => void }) {
  const chronicle = chronicleFor(bookId, entry.number);
  return (
    <article className="lb-page lb-topic" aria-label={entry.title}>
      <button type="button" className="lb-back" onClick={onBack}>
        <ArrowLeft size={16} />
        Мазмұнға оралу
      </button>
      <p className="lb-entry-kicker">§{entry.number}</p>
      <h2>{entry.title}</h2>
      <p className="lb-hook">{content.hook}</p>

      <section className="lb-plain">
        <h3>Қарапайым тілмен</h3>
        <Highlights topic={`${bookId}-${entry.number}`} paragraphs={content.plain} />
      </section>

      <section>
        <h3>Уақыт сызығы</h3>
        <Timeline items={content.timeline} />
      </section>

      {chronicle && entry.number ? (
        <EraMap key={entry.number} chronicle={chronicle} topic={entry.number} points={content.map?.points} />
      ) : (
        content.map && <LibraryMap title={content.map.title} points={content.map.points} />
      )}
      {content.photos && <Photos photos={content.photos} />}

      <section>
        <h3>Кітап тілінде</h3>
        <dl className="lb-terms">
          {content.terms.map(t => (
            <div key={t.term}>
              <dt>{t.term}</dt>
              <dd>{t.meaning}</dd>
            </div>
          ))}
        </dl>
      </section>

      <aside className="lb-fact">
        <Lightbulb size={20} />
        <div>
          <strong>Қызық факт</strong>
          <p>{content.fact}</p>
        </div>
      </aside>

      <TaskDeck tasks={content.tasks} />

      <nav className="lb-turn" aria-label="Беттер">
        {prev && (
          <button type="button" onClick={() => onOpen(prev)}>
            <ArrowLeft size={16} />
            <span>{entryLabel(prev)}</span>
          </button>
        )}
        {next && (
          <button type="button" data-next="true" onClick={() => onOpen(next)}>
            <span>{entryLabel(next)}</span>
            <ArrowRight size={16} />
          </button>
        )}
      </nav>

      <PageFoot page={entry.page} />
    </article>
  );
}
