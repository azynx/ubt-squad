import React, { useMemo } from 'react';
import { Check, Flag, Lock, Play, Star } from 'lucide-react';
import { AliLesson } from '../../data/aliCourse/types';
import { m, spring, useReducedMotion } from '../../design/motion/Motion';

const ROW = 164;
/** Horizontal position (0–100) of node i: a gentle steppe road that swings left and right. */
const xOf = (i: number) => 50 + Math.sin(i * 0.95) * 26;

/**
 * «Тарих жолы»: the lesson map. A road draws itself through the lessons, the
 * finished stretch glows yellow, lesson seals pop in as they scroll into view,
 * Ali sits next to today's lesson and a flag marks every fifth stop.
 */
export function AliPath({
  lessons,
  progress,
  isAdmin,
  onOpen,
}: {
  lessons: AliLesson[];
  progress: Record<string, { completed: boolean; score: number }>;
  isAdmin: boolean;
  onOpen: (lesson: AliLesson) => void;
}) {
  const reduce = useReducedMotion();
  const n = lessons.length;
  const height = Math.max(1, n) * ROW;
  const done = lessons.map((l) => !!progress[l.id]?.completed);
  const currentIndex = done.findIndex((d) => !d);
  const lastDone = done.lastIndexOf(true);

  // One smooth path through every node centre (viewBox: 100 wide, `height` tall).
  const d = useMemo(() => {
    if (n === 0) return '';
    let path = `M ${xOf(0)} ${ROW / 2}`;
    for (let i = 1; i < n; i++) {
      const x0 = xOf(i - 1), y0 = ROW / 2 + (i - 1) * ROW;
      const x1 = xOf(i), y1 = ROW / 2 + i * ROW;
      path += ` C ${x0} ${y0 + ROW * 0.55}, ${x1} ${y1 - ROW * 0.55}, ${x1} ${y1}`;
    }
    return path;
  }, [n]);
  // The yellow stretch runs from the start to the lesson you are on now.
  const doneShare = n > 1 ? Math.min(1, (lastDone + 1) / (n - 1)) : 0;

  return (
    <div className="al-path" style={{ height }}>
      <svg className="al-road" viewBox={`0 0 100 ${height}`} preserveAspectRatio="none" aria-hidden="true">
        <path d={d} className="al-road-base" vectorEffect="non-scaling-stroke" />
        <m.path
          d={d}
          className="al-road-dash"
          vectorEffect="non-scaling-stroke"
          initial={{ pathLength: reduce ? 1 : 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.6, ease: 'easeInOut' }}
        />
        {lastDone >= 0 && (
          <m.path
            d={d}
            className="al-road-done"
            vectorEffect="non-scaling-stroke"
            initial={{ pathLength: reduce ? doneShare : 0 }}
            animate={{ pathLength: doneShare }}
            transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1], delay: 0.4 }}
          />
        )}
      </svg>

      {lessons.map((lesson, i) => {
        const isDone = done[i];
        const unlocked = i === 0 || done[i - 1] || isAdmin;
        const isCurrent = i === currentIndex && unlocked;
        const state = isDone ? 'done' : isCurrent ? 'current' : unlocked ? 'open' : 'locked';
        const xp = lesson.xp ? lesson.xp.read + lesson.xp.test + lesson.xp.feynman : lesson.xpReward || 100;
        const score = progress[lesson.id]?.score ?? 0;
        const total = lesson.questions.length || 1;
        const stars = isDone ? (score / total >= 0.9 ? 3 : score / total >= 0.6 ? 2 : 1) : 0;
        const left = xOf(i);
        return (
          <div key={lesson.id} className="al-stop" data-side={left > 50 ? 'right' : 'left'} style={{ top: i * ROW, left: `${left}%` }}>
            {i > 0 && i % 5 === 0 && (
              <m.span
                className="al-milestone"
                initial={{ opacity: 0, y: 10, rotate: -12 }}
                whileInView={{ opacity: 1, y: 0, rotate: -6 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={spring.bouncy}
              >
                <Flag size={14} /> {i / 5 + 1}-кезең
              </m.span>
            )}
            <m.button
              type="button"
              className="al-seal"
              data-state={state}
              disabled={!unlocked}
              onClick={() => onOpen(lesson)}
              aria-label={`${lesson.paragraphNumber} ${lesson.title}${isDone ? ', өтілді' : !unlocked ? ', жабық' : ''}`}
              initial={{ opacity: 0, scale: reduce ? 1 : 0.5, rotate: reduce ? 0 : -20 }}
              whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
              viewport={{ once: true, margin: '-30px' }}
              transition={{ ...spring.bouncy, delay: reduce ? 0 : Math.min(i, 6) * 0.05 }}
              whileHover={unlocked ? { scale: 1.08, rotate: -3 } : undefined}
              whileTap={unlocked ? { scale: 0.92 } : undefined}
            >
              <span className="al-seal-face">
                {isDone ? <Check size={28} strokeWidth={3} /> : unlocked ? <Play size={26} className="al-play" /> : <Lock size={22} />}
                <b>{lesson.paragraphNumber}</b>
              </span>
              {isDone && (
                <span className="al-stars" aria-label={`${stars} жұлдыз`}>
                  {[0, 1, 2].map((s) => <Star key={s} size={13} data-on={s < stars} />)}
                </span>
              )}
            </m.button>
            {isCurrent && (
              <m.span
                className="al-guide"
                initial={{ opacity: 0, x: left > 50 ? 20 : -20, scale: 0.8 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                transition={{ ...spring.bouncy, delay: 0.9 }}
              >
                <img src="/curator_ali.jpg" alt="" referrerPolicy="no-referrer" />
                <span>Бүгін осы!</span>
              </m.span>
            )}
            <m.div
              className="al-stop-label"
              initial={{ opacity: 0, y: 8 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-30px' }}
              transition={{ duration: 0.35, delay: reduce ? 0 : Math.min(i, 6) * 0.05 + 0.1 }}
            >
              <strong>{lesson.title}</strong>
              <small>{lesson.questions.length} сұрақ · {lesson.flashcards.length} карта · +{xp} XP</small>
            </m.div>
          </div>
        );
      })}
    </div>
  );
}
