import React from 'react';
import { FormulaVisual } from './parts/FormulaVisual';
import { FunctionsLab } from './FunctionsLab';
import { SolidsLab } from './SolidsLab';
import { TrigLab } from './TrigLab';
import type { Visual } from './links';
import '../styles/lab.css';
import '../styles/lab-scenes.css';
import '../styles/lab-hero.css';

/** The animated explanation under a checked question. It starts playing as it opens. */
export default function SkillVisual({ visual }: { visual: Visual }) {
  return (
    <div className="lab lab--inline">
      {visual.lab === 'functions' && <FunctionsLab initial={visual.family} compact autoPlay />}
      {visual.lab === 'solids' && <SolidsLab initial={visual.solid} compact autoPlay />}
      {visual.lab === 'trig' && <TrigLab autoPlay />}
      {visual.lab === 'square' && <FormulaVisual />}
    </div>
  );
}
