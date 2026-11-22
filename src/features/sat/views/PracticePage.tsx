import React, { useState } from 'react';
import { SECTION_NAME, SKILL_NAME, domainsOf } from '../blueprint';
import { PLAYBOOK } from '../data/playbook';
import { useSatText } from '../i18n';
import type { Difficulty, Section, SkillId } from '../types';
import type { SessionPlan } from './Session';

const COUNTS = [5, 10, 20, 0];

export function PracticePage({ onStart }: { onStart: (plan: SessionPlan) => void }) {
  const { t, tri } = useSatText();
  const [section, setSection] = useState<Section | null>(null);
  const [skill, setSkill] = useState<SkillId | null>(null);
  const [difficulty, setDifficulty] = useState<Difficulty | null>(null);
  const [count, setCount] = useState(10);

  const sections: Section[] = section ? [section] : ['rw', 'math'];

  const start = () =>
    onStart({
      mode: count ? 'practice' : 'endless',
      count,
      wish: { section: section ?? undefined, skill: skill ?? undefined, difficulty: difficulty ?? undefined },
    });

  return (
    <div className="st-page">
      <header className="st-page-head"><h2>{t('practiceTitle')}</h2></header>

      <div className="st-builder">
        <fieldset>
          <legend>{t('section')}</legend>
          <div className="st-choice">
            {([null, 'rw', 'math'] as const).map((id) => (
              <button
                key={id ?? 'both'}
                type="button"
                aria-pressed={section === id}
                onClick={() => {
                  setSection(id);
                  setSkill(null);
                }}
              >
                {id ? SECTION_NAME[id] : t('both')}
              </button>
            ))}
          </div>
        </fieldset>

        <label className="st-field">
          <span>{t('skill')}</span>
          <select value={skill ?? ''} onChange={(event) => setSkill((event.target.value || null) as SkillId | null)}>
            <option value="">{t('anySkill')}</option>
            {sections.flatMap((id) => domainsOf(id)).map((domain) => (
              <optgroup key={domain.id} label={domain.name}>
                {domain.skills.map((item) => <option key={item} value={item}>{SKILL_NAME[item]}</option>)}
              </optgroup>
            ))}
          </select>
        </label>

        {skill && (
          <dl className="st-play">
            <div><dt>{t('strategy')}</dt><dd>{tri(PLAYBOOK[skill].move)}</dd></div>
            <div><dt>{t('trapLabel')}</dt><dd>{tri(PLAYBOOK[skill].trap)}</dd></div>
          </dl>
        )}

        <fieldset>
          <legend>{t('level')}</legend>
          <div className="st-choice">
            {([null, 1, 2, 3] as const).map((level) => (
              <button key={level ?? 'auto'} type="button" aria-pressed={difficulty === level} onClick={() => setDifficulty(level)}>
                {level === null ? t('auto') : t(level === 1 ? 'easy' : level === 2 ? 'medium' : 'hard')}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend>{t('length')}</legend>
          <div className="st-choice">
            {COUNTS.map((n) => (
              <button key={n} type="button" aria-pressed={count === n} onClick={() => setCount(n)}>{n || t('unlimited')}</button>
            ))}
          </div>
        </fieldset>

        <button type="button" className="st-btn st-btn--big" onClick={start}>{t('startSet')}</button>
      </div>
    </div>
  );
}
