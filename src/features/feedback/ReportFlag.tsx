import React from 'react';
import { openReport, type ReportContext } from './bus';
import { useShellLanguage } from '../../components/shell/navigation';
import './flag.css';

/**
 * Small 🚩 next to a test question or a lesson step. Opens «Қате туралы хабарлау»
 * with the question or lesson already attached.
 */
export function ReportFlag({ context, className }: { context: ReportContext; className?: string }) {
  const [language] = useShellLanguage();
  const label = language === 'ru' ? 'Сообщить об ошибке' : 'Қате туралы хабарлау';
  return (
    <button
      type="button"
      className={`sq-report-flag${className ? ` ${className}` : ''}`}
      title={label}
      aria-label={label}
      onClick={(e) => {
        e.stopPropagation();
        openReport(context);
      }}
    >
      <span aria-hidden="true">🚩</span>
    </button>
  );
}
