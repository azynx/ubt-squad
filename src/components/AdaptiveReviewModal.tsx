import React, { useMemo, useState } from 'react';
import { ArrowRight, Brain, Calendar, RotateCw, Sparkles, User, X, Zap } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Question } from '../types';
import { QuizArena } from './quiz/QuizArena';
import { QzPortal, questionText, useScrollLock } from '../design/quiz/QuizKit';

interface AdaptiveReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const SESSION_SIZE = 10;

type Focus = 'history_kazakh' | 'dates' | 'figures' | 'weakness';

export const AdaptiveReviewModal: React.FC<AdaptiveReviewModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;
  return (
    <QzPortal>
      <AdaptiveReview onClose={onClose} />
    </QzPortal>
  );
};

function AdaptiveReview({ onClose }: { onClose: () => void }) {
  const { questions, mistakes, answerQuestion, currentUser } = useApp();
  const [run, setRun] = useState<{ title: string; list: Question[] } | null>(null);
  useScrollLock(!run);

  const topicOf = (q: Question) => q.topic || q.topicName || '';

  const unresolved = useMemo(
    () =>
      mistakes
        .filter((m: any) => !m.resolved)
        .map((m: any) => questions.find((q: Question) => q.id === m.questionId))
        .filter((q: Question | undefined): q is Question => Boolean(q)),
    [mistakes, questions],
  );

  const weakSubject: string = currentUser?.weakestSubject || 'Математикалық сауаттылық';
  const groups = useMemo(() => {
    const by = (pred: (q: Question) => boolean) => questions.filter(pred);
    const list: { id: Focus; title: string; reason: string; icon: typeof Brain; pool: Question[] }[] = [
      {
        id: 'history_kazakh',
        title: 'Қазақ хандығы мен саяси тарих',
        reason: 'ҰБТ-да жиі кездесетін базалық тақырып',
        icon: Brain,
        pool: by((q) => topicOf(q).includes('хан') || questionText(q).includes('хан')),
      },
      {
        id: 'dates',
        title: 'Маңызды даталар мен жылдар',
        reason: 'Хронологияны бекіту',
        icon: Calendar,
        pool: by((q) => /жыл|ғасыр|дәуір/.test(questionText(q)) || topicOf(q).includes('дата')),
      },
      {
        id: 'figures',
        title: 'Тұлғалар мен қайраткерлер',
        reason: 'Хандар, билер, батырлар',
        icon: User,
        pool: by((q) => /хан|би|батыр|кім/.test(questionText(q))),
      },
      {
        id: 'weakness',
        title: `Әлсіз тұс: ${weakSubject}`,
        reason: 'Жеке статистикаң бойынша',
        icon: Zap,
        pool: by((q) => (weakSubject.includes('тарих') ? q.subjectId === 'history' : q.subjectId === 'math')),
      },
    ];
    return list;
  }, [questions, weakSubject]);

  const shuffled = <T,>(list: T[]) => [...list].sort(() => Math.random() - 0.5);

  const start = (title: string, extra: Question[]) => {
    // Unresolved mistakes first, then the chosen focus; no duplicates.
    const mistakeIds = new Set(unresolved.map((q) => q.id));
    const rest = Array.from(new Map(extra.filter((q) => !mistakeIds.has(q.id)).map((q) => [q.id, q])).values());
    setRun({ title, list: [...shuffled(unresolved), ...shuffled(rest)].slice(0, SESSION_SIZE) });
  };

  if (run) {
    return (
      <QuizArena
        questions={run.list}
        title={run.title}
        intro
        answer={(q, optionId, seconds) => answerQuestion(q.id, optionId, seconds, q)}
        onClose={() => setRun(null)}
      />
    );
  }

  const mixSize = Math.min(SESSION_SIZE, new Set([...unresolved, ...questions].map((q) => q.id)).size);

  return (
    <div
      className="qz qz-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="adaptive-review-title"
      id="adaptive-review-modal"
    >
      <div className="qz-shell">
        <header className="qz-hud">
          <div className="qz-hud-title">
            <span className="b-kicker">Бүгін қайталау керек</span>
            <strong id="adaptive-review-title">Бейімделген қайталау</strong>
          </div>
          <div className="qz-hud-side">
            <button type="button" className="qz-icon-btn" onClick={onClose} aria-label="Жабу">
              <X />
            </button>
          </div>
        </header>

        <section
          className="qz-board qz-enter"
          style={{ ['--qz-board-shadow' as string]: 'var(--b-pink)' } as React.CSSProperties}
        >
          <span className="qz-card-icon" aria-hidden="true">
            <RotateCw />
          </span>
          <div>
            <span className="b-kicker">Жеке қайталау жоспары</span>
            <h2>Қателерден бастаймыз</h2>
            <p>
              Қателер банкінде шешілмеген {unresolved.length} сұрақ бар. Сессия солардан басталып, таңдаған бағытпен
              толықтырылады — бір раундта {SESSION_SIZE} сұраққа дейін.
            </p>
          </div>
        </section>

        <ul className="qz-weak">
          {groups.map((g) => {
            const Icon = g.icon;
            const count = Math.min(SESSION_SIZE, g.pool.length);
            return (
              <li key={g.id}>
                <div className="qz-weak-copy">
                  <Icon aria-hidden="true" />
                  <div>
                    <b>{g.title}</b>
                    <small>
                      {g.reason} · {count} сұрақ
                    </small>
                  </div>
                </div>
                <button
                  type="button"
                  className="b-btn b-btn--sm b-btn--paper"
                  disabled={count === 0 && unresolved.length === 0}
                  onClick={() => start(g.title, g.pool)}
                >
                  Осыны қайталау <ArrowRight size={16} aria-hidden="true" />
                </button>
              </li>
            );
          })}
        </ul>

        <div className="qz-actions">
          <button
            type="button"
            id="start-adaptive-session-btn"
            className="b-btn"
            disabled={mixSize === 0}
            onClick={() => start('Бейімделген экспресс-тест', questions)}
          >
            <Sparkles size={18} aria-hidden="true" /> Аралас экспресс-тест ({mixSize} сұрақ)
          </button>
        </div>
      </div>
    </div>
  );
}
