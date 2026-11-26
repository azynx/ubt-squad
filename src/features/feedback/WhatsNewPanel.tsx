import React, { useEffect, useState } from 'react';
import {
  BarChart3, BookOpen, Bot, CreditCard, Dumbbell, Flag, Gauge, Languages, LayoutGrid, NotebookPen,
  Palette, School, ShieldCheck, Terminal, UserRound, Users, Zap, ArrowRight, type LucideIcon,
} from 'lucide-react';
import { CHANGELOG, markAllSeen, readSeenId, type ChangelogSection } from './changelog';
import { onWhatsNewOpen, openMajorUpdate, openReport } from './bus';
import { Sheet } from './Sheet';

export const SECTION_ICONS: Record<ChangelogSection, LucideIcon> = {
  subjects: LayoutGrid,
  ielts: Languages,
  sat: NotebookPen,
  unt: School,
  progress: BarChart3,
  library: BookOpen,
  trainer: Dumbbell,
  ai: Bot,
  security: ShieldCheck,
  speed: Gauge,
  pro: CreditCard,
  flow: Zap,
  account: UserRound,
  feedback: Flag,
  squad: Users,
  appearance: Palette,
  code: Terminal,
};

const MONTHS = {
  kk: ['қаңтар', 'ақпан', 'наурыз', 'сәуір', 'мамыр', 'маусым', 'шілде', 'тамыз', 'қыркүйек', 'қазан', 'қараша', 'желтоқсан'],
  ru: ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'],
};

const formatDate = (iso: string, lang: 'kk' | 'ru') => {
  const [, m, d] = iso.split('-').map(Number);
  return `${d} ${MONTHS[lang][(m || 1) - 1]}`;
};

export function WhatsNewPanel({ language, onGo }: { language: 'kk' | 'ru'; onGo: (tab: string) => void }) {
  const [open, setOpen] = useState(false);
  // Remember what was new at the moment of opening, then mark everything seen.
  const [newIds, setNewIds] = useState<Set<string>>(new Set());
  const t = (kk: string, ru: string) => (language === 'ru' ? ru : kk);

  useEffect(() => onWhatsNewOpen(() => {
    const seen = readSeenId();
    const at = seen ? CHANGELOG.findIndex((e) => e.id === seen) : -1;
    // First visit: only the latest day gets the «жаңа» label, not the whole history.
    const fresh = at >= 0 ? CHANGELOG.slice(0, at) : CHANGELOG.filter((e) => e.date === CHANGELOG[0]?.date);
    setNewIds(new Set(fresh.map((e) => e.id)));
    setOpen(true);
    markAllSeen();
  }), []);

  let lastDate = '';
  return (
    <Sheet open={open} onClose={() => setOpen(false)} labelledBy="fb-whatsnew-title" closeLabel={t('Жабу', 'Закрыть')}
      title={<>✨ {t('Не жаңа', 'Что нового')}</>}>
      <p className="fb-lead">{t('UBT SQUAD сайтының соңғы жаңартулары.', 'Последние обновления сайта UBT SQUAD.')}</p>
      <div style={{ marginBottom: 12 }}>
        <button type="button" className="fb-btn" onClick={() => { setOpen(false); openMajorUpdate(); }}>
          🚀 {t('Ірі жаңарту презентациясын ашу: Python Studio', 'Шоу-презентация крупного обновления: Python Studio')}
        </button>
      </div>
      <ol className="fb-log">
        {CHANGELOG.map((entry) => {
          const Icon = SECTION_ICONS[entry.section] ?? Zap;
          const copy = entry[language];
          const showDate = entry.date !== lastDate;
          lastDate = entry.date;
          return (
            <React.Fragment key={entry.id}>
              {showDate && <li className="fb-log-date" aria-hidden="false"><span>{formatDate(entry.date, language)}</span></li>}
              <li className="fb-log-item" data-new={newIds.has(entry.id) || undefined}>
                <span className="fb-log-icon" data-section={entry.section} aria-hidden="true"><Icon /></span>
                <div className="fb-log-body">
                  <strong>
                    {copy.title}
                    {newIds.has(entry.id) && <span className="fb-new-badge">{t('жаңа', 'новое')}</span>}
                  </strong>
                  <p>{copy.text}</p>
                  {entry.tab && (
                    <button type="button" className="fb-link" onClick={() => { setOpen(false); onGo(entry.tab!); }}>
                      {t('Ашу', 'Открыть')} <ArrowRight aria-hidden="true" />
                    </button>
                  )}
                </div>
              </li>
            </React.Fragment>
          );
        })}
      </ol>
      <div className="fb-foot">
        <button type="button" className="fb-btn fb-btn--ghost" onClick={() => { setOpen(false); openReport({ kind: 'idea' }); }}>
          💡 {t('Идея ұсыну', 'Предложить идею')}
        </button>
      </div>
    </Sheet>
  );
}
