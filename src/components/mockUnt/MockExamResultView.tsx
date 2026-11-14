import React, { useState } from 'react';
import { ArrowRight, BarChart3, BookOpen, RotateCcw, Share2 } from 'lucide-react';
import { ExamAttempt, ExamScoreSummary, MockSubjectId } from '../../types/mockUnt';
import { ALL_EXAM_SUBJECTS } from '../../data/mockUnt/subjectsConfig';
import { useApp } from '../../context/AppContext';
import { LETTERS, QzReviewItem, QzRing } from '../../design/quiz/QuizKit';

interface MockExamResultViewProps {
  attempt: ExamAttempt;
  score: ExamScoreSummary;
  onRestart: () => void;
  onViewHistory: () => void;
}

// Optional fields a richer scorer may add on top of ExamScoreSummary.
interface SubjectRow {
  subjectName?: string;
  percentage?: number;
  score: number;
  maxScore: number;
}
interface WeakTopic {
  topicName: string;
  subjectName?: string;
  accuracyPercentage?: number;
  wrongCount?: number;
  courseTabLink?: string;
}

const keyOf = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || '';

export const MockExamResultView: React.FC<MockExamResultViewProps> = ({ attempt, score, onRestart, onViewHistory }) => {
  const { setActiveTab } = useApp();
  const [showAll, setShowAll] = useState<boolean>(false);
  const [copiedShare, setCopiedShare] = useState<boolean>(false);

  const questions = attempt.questions || [];
  const isRight = (q: (typeof questions)[number]) => {
    const userAns = attempt.answers[q.id]?.selectedOption;
    return !!userAns && userAns.toUpperCase() === keyOf(q.correctAnswer).toUpperCase();
  };
  const wrongQuestions = questions.filter((q) => !isRight(q));
  const maxScore = score.maxScore || 140;
  const title = (attempt as typeof attempt & { variantTitle?: string }).variantTitle || attempt.title;
  const weakTopics = (score as typeof score & { weakTopics?: WeakTopic[] }).weakTopics || [];
  const subjects = Object.entries(score.subjectScores || {}).map(([subjectId, row]) => {
    const r = row as typeof row & SubjectRow;
    const pct = r.percentage ?? (r.maxScore ? Math.round((r.score / r.maxScore) * 100) : 0);
    return { subjectId, name: r.subjectName || ALL_EXAM_SUBJECTS[subjectId as MockSubjectId]?.name || subjectId, pct, ...r };
  });

  const handleOpenCourseTopic = (tabLink?: string) => setActiveTab(tabLink || 'content');

  const handleShareResult = () => {
    const shareText = `🎯 Мен ҰБТ SQUAD сынағынан ${score.totalScore}/${maxScore} балл жинадым! (Дәлдік: ${score.percentage}%)\n\nСен қанша жинай аласың? Өзіңді тексер: @ubt_squad_bot`;
    const tg = (window as any).Telegram?.WebApp;
    if (tg?.openTelegramLink) {
      const shareUrl = `https://t.me/share/url?url=${encodeURIComponent('https://t.me/ubt_squad_bot')}&text=${encodeURIComponent(shareText)}`;
      tg.openTelegramLink(shareUrl);
      return;
    }
    if (navigator.share) {
      navigator.share({ title: 'ҰБТ SQUAD Нәтижем', text: shareText, url: 'https://t.me/ubt_squad_bot' }).catch(() => {});
    } else {
      navigator.clipboard?.writeText(shareText).catch(() => {});
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 3000);
    }
  };

  // ҰБТ thresholds (100 and 50 of 140), scaled to this variant's maximum.
  const ratio = maxScore ? score.totalScore / maxScore : 0;
  const verdict =
    ratio >= 100 / 140
      ? { word: 'Грант аймағы', note: 'Керемет нәтиже! Мемлекеттік грантқа мүмкіндігің жоғары.', color: 'var(--b-green)' }
      : ratio >= 50 / 140
        ? { word: 'Шекті балл бар', note: 'Шекті балл жиналды. Әлі де шыңдалу керек.', color: 'var(--b-yellow)' }
        : { word: 'Шекке жетпеді', note: 'Шекті баллға жетпеді. Төмендегі әлсіз тақырыптардан баста.', color: 'var(--b-pink)' };

  const optText = (q: (typeof questions)[number], id?: string) => {
    const i = q.options.findIndex((o) => !!id && o.id.toUpperCase() === id.toUpperCase());
    return i < 0 ? undefined : `${LETTERS[i] ?? q.options[i].id}) ${q.options[i].text}`;
  };

  const reviewList = showAll ? questions : wrongQuestions;

  return (
    <div className="qz" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 22, maxWidth: 980, margin: '0 auto' }}>
      <section
        className="qz-board qz-enter"
        style={{ ['--qz-board-shadow' as string]: verdict.color } as React.CSSProperties}
      >
        <QzRing value={score.percentage} label="дәлдік" color={verdict.color} />
        <div>
          <span className="b-kicker">ҰБТ сынақ нәтижесі · {title}</span>
          <h2>
            {score.totalScore}
            <span style={{ fontSize: '0.45em', letterSpacing: 0 }}> / {maxScore} балл</span>
          </h2>
          <p>
            <span className="qz-stamp" data-tone="ink" style={{ fontSize: 16, marginRight: 10 }}>
              {verdict.word}
            </span>
            {verdict.note}
          </p>
        </div>
      </section>

      {subjects.length > 0 && (
        <section className="qz-panel" aria-labelledby="qz-subjects-title">
          <div className="qz-section-title">
            <h3 id="qz-subjects-title">Пәндер бойынша</h3>
            <span>{subjects.length} пән</span>
          </div>
          <div className="qz-subjects">
            {subjects.map((sub, i) => {
              const colors = ['var(--b-yellow)', 'var(--b-pink)', 'var(--b-green)', 'var(--b-blue)', 'var(--b-orange)'];
              return (
                <div className="qz-subject" key={sub.subjectId}>
                  <div className="qz-subject-top">
                    <span>{sub.name}</span>
                    <span>{sub.pct}%</span>
                  </div>
                  <strong>
                    {sub.score}
                    <small>/ {sub.maxScore} балл</small>
                  </strong>
                  <div className="qz-bar" role="img" aria-label={`${sub.pct}%`}>
                    <i
                      style={
                        {
                          width: `${Math.min(100, Math.max(0, sub.pct))}%`,
                          ['--qz-bar-color' as string]: colors[i % colors.length],
                        } as React.CSSProperties
                      }
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {weakTopics.length > 0 && (
        <section className="qz-panel" aria-labelledby="qz-weak-title">
          <div className="qz-section-title">
            <h3 id="qz-weak-title">Әлсіз тақырыптар</h3>
            <span>{weakTopics.length} тақырып</span>
          </div>
          <ul className="qz-weak">
            {weakTopics.slice(0, 6).map((topic, i) => (
              <li key={i}>
                <div>
                  <b>{topic.topicName}</b>
                  <small>
                    {[
                      topic.subjectName,
                      topic.accuracyPercentage !== undefined ? `дәлдік ${topic.accuracyPercentage}%` : '',
                      topic.wrongCount !== undefined ? `${topic.wrongCount} қате` : '',
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </small>
                </div>
                <button
                  type="button"
                  className="b-btn b-btn--sm b-btn--paper"
                  onClick={() => handleOpenCourseTopic(topic.courseTabLink)}
                >
                  <BookOpen size={16} aria-hidden="true" /> Тақырыпты оқу
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="qz-panel" aria-labelledby="qz-review-title">
        <div className="qz-section-title">
          <h3 id="qz-review-title">{showAll ? 'Барлық сұрақтар' : `Қателер (${wrongQuestions.length})`}</h3>
          <button type="button" className="qz-tool" onClick={() => setShowAll((v) => !v)} aria-pressed={showAll}>
            {showAll ? 'Тек қателер' : `Барлығын көрсету (${questions.length})`}
          </button>
        </div>
        {reviewList.length === 0 ? (
          <p style={{ margin: 0, color: 'var(--b-text-2)', fontWeight: 600 }}>Бірде-бір қате жоқ!</p>
        ) : (
          <ol className="qz-review">
            {reviewList.map((q) => {
              const userAns = attempt.answers[q.id]?.selectedOption;
              return (
                <QzReviewItem
                  key={q.id}
                  index={questions.indexOf(q) + 1}
                  tone={isRight(q) ? 'right' : userAns ? 'wrong' : 'empty'}
                  question={q.questionText}
                  yourAnswer={optText(q, userAns)}
                  rightAnswer={optText(q, keyOf(q.correctAnswer))}
                  explanation={q.explanation}
                  extra={
                    <span className="qz-chip" style={{ color: 'var(--b-text-3)', justifySelf: 'start' }}>
                      {ALL_EXAM_SUBJECTS[q.subjectId]?.shortName} · {q.topicName}
                    </span>
                  }
                />
              );
            })}
          </ol>
        )}
      </section>

      <div className="qz-actions">
        <button type="button" className="b-btn b-btn--ghost" onClick={onViewHistory}>
          <BarChart3 size={18} aria-hidden="true" /> Нәтижелер тарихы
        </button>
        <button type="button" className="b-btn b-btn--paper" onClick={handleShareResult}>
          <Share2 size={18} aria-hidden="true" /> {copiedShare ? 'Көшірілді!' : 'Бөлісу'}
        </button>
        <button type="button" className="b-btn" onClick={onRestart}>
          <RotateCcw size={18} aria-hidden="true" /> Жаңа сынақ <ArrowRight size={18} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
};
