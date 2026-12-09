import React, { useEffect, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { SUBJECTS } from '../../data/subjects/registry';
import { SubjectsFolder } from './SubjectsFolder';
import { BooksFolder } from './BooksFolder';
import { GoalsFolder } from './GoalsFolder';
import { EduSubjectsWorkspace } from '../eduFoundation/components/EduSubjectsWorkspace';
import { useShellLanguage } from '../../components/shell/navigation';
import './learn.css';
import { OPEN_SUBJECT_KEY } from '../subjectHub/routing';

const pendingSubject = () => { try { return sessionStorage.getItem(OPEN_SUBJECT_KEY); } catch { return null; } };

type FolderId = 'subjects' | 'st_curator' | 'skills' | 'books' | 'olympiad' | 'goals' | 'trainer';

const FOLDERS: { id: FolderId; name: string; color: string; stickers: [string, string, string]; count?: string; soon?: boolean }[] = [
  { id: 'subjects', name: 'Пәндер', color: '#7be08f', stickers: ['📐', '⚛️', '🧪'], count: `${SUBJECTS.length} пән` },
  { id: 'st_curator', name: '🔥 Сабақ тапсыру · РЕКС', color: '#f3c969', stickers: ['📞', '🔥', '👑'], count: 'РЕКС · Звонок' },
  { id: 'books', name: 'Кітаптар', color: '#ff8f4d', stickers: ['📚', '🔖', '☕'], count: 'күніне 10 бет' },
  { id: 'goals', name: 'Мақсаттар', color: '#9fe3ff', stickers: ['🎯', '🚀', '✅'] },
  { id: 'trainer', name: 'Тренажер', color: '#ffffff', stickers: ['⚡', '⏰', '📝'] },
  { id: 'skills', name: 'Дағдылар', color: '#ffe066', stickers: ['🧠', '⏱️', '🗂️'], soon: true },
  { id: 'olympiad', name: 'Олимпиада', color: '#ff9be6', stickers: ['🏆', '🧩', '💡'], soon: true },
];

/** «Оқу орталығы»: Phase 1 Academic Subjects Studio with seamless access to classic folders. */
export function SubjectsMain() {
  const { setActiveTab } = useApp();
  const [shellLang] = useShellLanguage();
  // Always land in the unified 16-subject Studio (even when deep-linked via OPEN_SUBJECT_KEY from CoursesHub)
  const [viewMode, setViewMode] = useState<'studio' | 'legacy'>('studio');
  const [open, setOpen] = useState<FolderId | null>(null);
  useEffect(() => { window.scrollTo({ top: 0 }); }, [open, viewMode]);
  const back = () => setOpen(null);

  if (viewMode === 'studio') {
    return (
      <EduSubjectsWorkspace
        language={shellLang}
        onOpenLegacyAcademy={() => setViewMode('legacy')}
      />
    );
  }

  if (open === 'subjects') return <div className="ln-root"><SubjectsFolder onBack={back} /></div>;
  if (open === 'books') return <div className="ln-root"><BooksFolder onBack={back} /></div>;
  if (open === 'goals') return <div className="ln-root"><GoalsFolder onBack={back} /></div>;
  if (open === 'skills') {
    return (
      <div className="ln-root"><Soon title="Дағдылар" kicker="Өмірге және оқуға керек дағдылар" onBack={back}
        text="Бұл папкада оқу әдістері мен өмірлік дағдылар туралы сабақтар болады. Олар дайындалуда."
        links={[['Фейнман әдісі', 'feynman'], ['Оқу жоспары', 'squad_planner'], ['Бірге оқу', 'study'], ['Қателер банкі', 'mistakes']]}
        onLink={setActiveTab} /></div>
    );
  }
  if (open === 'olympiad') {
    return (
      <div className="ln-root"><Soon title="Олимпиада" kicker="Стандарттан тыс ойлау" onBack={back}
        text="Олимпиада есептері арқылы стандарттан тыс ойлауға үйрететін бөлім. Тапсырмалар дайындалуда."
        links={[['Тренажер: блиц', 'trainer']]} onLink={setActiveTab} /></div>
    );
  }

  return (
    <div className="ln-root ln-page">
      <section className="ln-hub" aria-label="Оқу орталығы">
        <span className="ln-hub-tag" aria-hidden="true">#SQUAD</span>
        <div className="ln-hub-title">
          <h1>Оқу орталығы</h1>
          <p>Папканы таңда: пәндер, кітаптар, мақсаттар және тағы басқалар.</p>
        </div>
        <div className="ln-folders">
          {FOLDERS.map((f, i) => (
            <button key={f.id} type="button" className="ln-folder" style={{ '--f': f.color, animationDelay: `${i * 70}ms` } as React.CSSProperties}
              onClick={() => (f.id === 'trainer' ? setActiveTab('trainer') : f.id === 'st_curator' ? setActiveTab('st_curator') : setOpen(f.id))}>
              <span className="ln-folder-art" aria-hidden="true">
                <span className="ln-folder-back" />
                <span className="ln-folder-stickers">
                  {f.stickers.map((s, k) => <span key={k} className="ln-sticker" style={{ '--r': `${[-12, 4, 14][k]}deg` } as React.CSSProperties}>{s}</span>)}
                </span>
                <span className="ln-folder-front" />
                {f.count && <span className="ln-folder-count">{f.count}</span>}
              </span>
              <span className="ln-folder-name">{f.name}</span>
              {f.soon && <span className="ln-folder-soon">жақында</span>}
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}

function Soon({ title, kicker, text, links, onBack, onLink }: {
  title: string; kicker: string; text: string; links: [string, string][];
  onBack: () => void; onLink: (tab: string) => void;
}) {
  return (
    <div className="ln-page">
      <button type="button" className="ln-back" onClick={onBack}><ArrowLeft size={18} aria-hidden="true" />Папкалар</button>
      <div className="ln-head"><div><span className="ln-kicker">{kicker}</span><h1>{title}</h1></div></div>
      <div className="ln-card ln-empty"><strong>Жақында</strong>{text}</div>
      {links.length > 0 && (
        <>
          <span className="ln-kicker">Қазір қолдануға болады</span>
          <div className="ln-links">
            {links.map(([label, tab]) => <button key={tab} type="button" className="ln-btn ln-btn--ghost" onClick={() => onLink(tab)}>{label}</button>)}
          </div>
        </>
      )}
    </div>
  );
}
