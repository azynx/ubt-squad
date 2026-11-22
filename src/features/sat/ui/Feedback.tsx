import React, { useState } from 'react';
import { Eye, MessageCircleQuestion, RefreshCw, Sparkles } from 'lucide-react';
import { ReportFlag } from '../../feedback/ReportFlag';
import { satApi } from '../api';
import { keyText } from '../bank';
import { SKILL_NAME } from '../blueprint';
import { PLAYBOOK } from '../data/playbook';
import type { RexMood } from '../data/margins';
import { useSatText } from '../i18n';
import type { MissReason, Question } from '../types';
import { L } from '../lab/copy';
import { visualFor } from '../lab/links';
import { MarginNote } from './Rex';
import { Rich } from './RichText';

const SkillVisual = React.lazy(() => import('../lab/SkillVisual'));
const REASONS: MissReason[] = ['concept', 'careless', 'trap', 'time'];

interface Props {
  question: Question;
  answer: string;
  ok: boolean;
  note?: string;
  mood?: RexMood;
  reason?: MissReason;
  onReason?: (reason: MissReason) => void;
  onSimilar?: () => void;
  onAskHall?: () => void;
}

export function Feedback({ question, answer, ok, note, mood, reason, onReason, onSimilar, onAskHall }: Props) {
  const { t, tri, lang } = useSatText();
  const [ai, setAi] = useState<{ state: 'idle' | 'busy' | 'fail' } | { state: 'done'; text: string }>({ state: 'idle' });
  const trap = !ok ? question.options?.find((option) => option.id === answer)?.why : undefined;
  const play = PLAYBOOK[question.skill];
  const visual = visualFor(question.id, question.skill);
  const [showVisual, setShowVisual] = useState(false);

  const askAi = async () => {
    setAi({ state: 'busy' });
    try {
      const { text } = await satApi<{ text: string }>('/api/ai/sat-explain', 'POST', { questionId: question.id, answer, lang });
      setAi({ state: 'done', text });
    } catch {
      setAi({ state: 'fail' });
    }
  };

  return (
    <section className="st-feedback" data-ok={ok} aria-live="polite">
      <header className="st-feedback-head">
        <h3>{ok ? t('right') : t('wrong')}</h3>
        {!ok && (
          <p>
            {t('answerIs')}{' '}
            {question.options ? <strong>{question.answer}</strong> : <strong lang="en"><Rich text={`\`${keyText(question)}\``} /></strong>}
          </p>
        )}
        <ReportFlag context={{ kind: 'question', subject: 'SAT', topic: SKILL_NAME[question.skill], itemId: question.id, itemType: 'question', text: question.stem }} />
      </header>

      {note && <MarginNote text={note} mood={mood} />}

      <p className="st-explain" lang="en"><Rich text={question.explain} /></p>
      {trap && (
        <p className="st-explain st-explain--trap" lang="en">
          <b>{t('yourTrap')}: </b>
          <Rich text={trap} />
        </p>
      )}

      <dl className="st-play">
        <div><dt>{t('strategy')}</dt><dd>{tri(play.move)}</dd></div>
        <div><dt>{t('trapLabel')}</dt><dd>{tri(play.trap)}</dd></div>
      </dl>

      {visual && (
        <button type="button" className="st-btn st-btn--plain st-show-visual" aria-expanded={showVisual} onClick={() => setShowVisual(!showVisual)}>
          <Eye aria-hidden="true" />
          {tri(showVisual ? L.hideVisual : L.showMe)}
        </button>
      )}
      {visual && showVisual && (
        <React.Suspense fallback={<p className="st-muted">…</p>}>
          <SkillVisual visual={visual} />
        </React.Suspense>
      )}

      {!ok && onReason && (
        <fieldset className="st-reasons">
          <legend>{t('whyMiss')}</legend>
          {REASONS.map((id) => (
            <button key={id} type="button" aria-pressed={reason === id} onClick={() => onReason(id)}>{t(id)}</button>
          ))}
        </fieldset>
      )}

      {ai.state === 'done' && (
        <div className="st-ai">
          <p>{ai.text}</p>
          <small>{t('aiNote')}</small>
        </div>
      )}
      {ai.state === 'fail' && <p className="st-muted" role="status">{t('explainFail')}</p>}

      <div className="st-feedback-tools">
        {ai.state !== 'done' && (
          <button type="button" className="st-link" onClick={() => void askAi()} disabled={ai.state === 'busy'}>
            <Sparkles aria-hidden="true" />
            {ai.state === 'busy' ? t('explaining') : t('explainAgain')}
          </button>
        )}
        {onSimilar && (
          <button type="button" className="st-link" onClick={onSimilar}>
            <RefreshCw aria-hidden="true" />
            {t('similar')}
          </button>
        )}
        {onAskHall && (
          <button type="button" className="st-link" onClick={onAskHall}>
            <MessageCircleQuestion aria-hidden="true" />
            {t('askHall')}
          </button>
        )}
      </div>
    </section>
  );
}
