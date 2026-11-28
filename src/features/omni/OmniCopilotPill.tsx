import React, { useEffect, useState } from 'react';
import { Sparkles, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useShellLanguage } from '../../components/shell/navigation';
import { clearCopilotTrail, onCopilotTrailChange, readCopilotTrail } from './omniActions';
import './omni.css';

export const OmniCopilotPill: React.FC = () => {
  const { activeTab, setActiveTab } = useApp();
  const [language] = useShellLanguage();
  const [trail, setTrail] = useState(() => readCopilotTrail());

  useEffect(() => onCopilotTrailChange(setTrail), []);

  useEffect(() => {
    setTrail(readCopilotTrail());
  }, [activeTab]);

  if (!trail || activeTab === 'omni' || activeTab === 'squad_omni') return null;

  const label = language === 'ru' ? trail.labelRu : trail.labelKk;

  return (
    <div className="omni-copilot-pill" role="status">
      <Sparkles size={14} className="text-sky-400 shrink-0" />
      <span>
        Omni → <strong>{label}</strong>
      </span>
      <button type="button" className="omni-copilot-back" onClick={() => setActiveTab('omni')}>
        ← Omni
      </button>
      <button
        type="button"
        onClick={clearCopilotTrail}
        className="bg-transparent border-0 text-slate-400 hover:text-white cursor-pointer p-0.5 flex"
        aria-label="Dismiss"
      >
        <X size={13} />
      </button>
    </div>
  );
};
// source of truth: main (squad-omni-1.0)
