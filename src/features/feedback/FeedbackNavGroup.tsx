import React from 'react';
import { Flag, Sparkles } from 'lucide-react';
import { openReport, openWhatsNew } from './bus';
import { useWhatsNewUnseen } from './useWhatsNew';
import './flag.css';

/** «Не жаңа» and «Қате туралы хабарлау» as a menu group, for the desktop rail and the phone menu. */
export function FeedbackNavGroup({ variant, t, onPick }: {
  variant: 'rail' | 'sheet';
  t: (kk: string, ru: string) => string;
  onPick?: () => void;
}) {
  const unseen = useWhatsNewUnseen();
  const item = (id: string, Icon: typeof Flag, label: string, action: () => void, dot = false) => (
    <li key={id}>
      <button
        type="button"
        id={variant === 'rail' ? `nav-item-${id}` : undefined}
        className="sq-nav-item"
        title={variant === 'rail' ? label : undefined}
        onClick={() => { onPick?.(); action(); }}
      >
        <span className="b-bubble sq-nav-bubble" data-state="empty" aria-hidden="true" />
        <Icon className="sq-nav-icon" aria-hidden="true" />
        <span className="sq-nav-label">{label}</span>
        {dot && <span className="sq-nav-dot" role="img" aria-label={t('жаңа жаңартулар бар', 'есть новые обновления')} />}
      </button>
    </li>
  );
  return (
    <div className="sq-nav-group">
      <p className="sq-nav-heading">{t('Байланыс', 'Связь')}</p>
      <ul>
        {item('whats_new', Sparkles, t('Не жаңа', 'Что нового'), openWhatsNew, unseen > 0)}
        {item('report', Flag, t('Қате туралы хабарлау', 'Сообщить об ошибке'), () => openReport({}))}
      </ul>
    </div>
  );
}

/** Dot on the phone «Мәзір» tab while there are unseen updates. */
export function WhatsNewTabDot() {
  const unseen = useWhatsNewUnseen();
  return unseen > 0 ? <span className="sq-nav-dot" aria-hidden="true" /> : null;
}
