import React, { useState } from 'react';
import { useSatText } from '../i18n';
import type { SkillId } from '../types';
import { L } from './copy';
import { FormulasLab } from './FormulasLab';
import { FunctionsLab } from './FunctionsLab';
import { MissionsLab } from './MissionsLab';
import { SolidsLab } from './SolidsLab';
import { SwingLab } from './SwingLab';
import { TrigLab } from './TrigLab';
import { VectorsLab } from './VectorsLab';
import '../styles/lab.css';
import '../styles/lab-scenes.css';
import '../styles/lab-hero.css';

const SCENES = ['missions', 'functions', 'swing', 'solids', 'vectors', 'trig', 'formulas'] as const;
type Scene = (typeof SCENES)[number];

export default function LabPage({ onPractice }: { onPractice: (skill: SkillId) => void }) {
  const { tri } = useSatText();
  const [scene, setScene] = useState<Scene>('missions');
  return (
    <div className="st-page lab">
      <header className="st-page-head">
        <h2>{tri(L.title)}</h2>
        <p>{tri(L.subtitle)}</p>
      </header>
      <nav className="lab-nav" aria-label={tri(L.title)}>
        {SCENES.map((id) => (
          <button key={id} type="button" data-scene={id} aria-current={scene === id ? 'true' : undefined} onClick={() => setScene(id)}>
            {tri(L[id])}
          </button>
        ))}
      </nav>
      {scene === 'missions' && <MissionsLab onPractice={onPractice} />}
      {scene === 'functions' && <FunctionsLab />}
      {scene === 'swing' && <SwingLab />}
      {scene === 'solids' && <SolidsLab />}
      {scene === 'vectors' && <VectorsLab />}
      {scene === 'trig' && <TrigLab />}
      {scene === 'formulas' && <FormulasLab />}
    </div>
  );
}
