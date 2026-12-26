import { useCallback, useEffect, useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { useShellLanguage } from '../../components/shell/navigation';
import { loadSubjectContent } from '../../data/subjects/registry';
import type { SubjectContent } from '../../data/subjects/types';
import { allBlocks, topicAnswers } from '../subjects/progress';
import { navigateToTopic } from '../subjectHub/routing';
import { KnowledgeMap } from './KnowledgeMap';
import { buildAll, subjectsWithLessons, type Evidence } from './data';

const SUBJECT_KEY = 'ubt-kmap-subject';
const readSubject = () => { try { return sessionStorage.getItem(SUBJECT_KEY); } catch { return null; } };

/**
 * «Білім картасы»: the learner's ҰБТ topics coloured by their own test answers and lessons.
 * Reads only what this browser saved («Пәндер» lessons, topic and section tests, mock ҰБТ),
 * so it opens instantly, also before sign-in, and never waits for the network.
 */
export function KnowledgeMapMain() {
  const app = useApp();
  const [language] = useShellLanguage();
  const [stamp, setStamp] = useState(0);
  const [content, setContent] = useState<Record<string, SubjectContent | undefined>>({});
  const [selected, setSelected] = useState<string | null>(readSubject);

  // Re-read saved progress when the learner comes back to this tab or another tab saves.
  useEffect(() => {
    const refresh = () => setStamp((s) => s + 1);
    const onVisible = () => { if (document.visibilityState === 'visible') refresh(); };
    window.addEventListener('storage', refresh);
    document.addEventListener('visibilitychange', onVisible);
    return () => { window.removeEventListener('storage', refresh); document.removeEventListener('visibilitychange', onVisible); };
  }, []);

  const saved = useMemo(() => ({ answers: topicAnswers(), blocks: allBlocks() }), [stamp]); // eslint-disable-line react-hooks/exhaustive-deps

  // Lessons are needed to count finished lessons per topic: load only subjects with progress and the open one.
  const needed = useMemo(() => {
    const ids = new Set(subjectsWithLessons(saved.blocks));
    if (selected) ids.add(selected);
    return [...ids];
  }, [saved.blocks, selected]);
  useEffect(() => {
    let alive = true;
    for (const id of needed) {
      if (id in content) continue;
      loadSubjectContent(id)
        .then((c) => { if (alive) setContent((m) => ({ ...m, [id]: c })); })
        .catch(() => { if (alive) setContent((m) => ({ ...m, [id]: { subjectId: id, textbooks: [], topics: {} } })); });
    }
    return () => { alive = false; };
  }, [needed]); // eslint-disable-line react-hooks/exhaustive-deps

  const subjects = useMemo(() => buildAll({ ...saved, content } as Evidence), [saved, content]);

  const select = useCallback((id: string | null) => {
    setSelected(id);
    try { if (id) sessionStorage.setItem(SUBJECT_KEY, id); else sessionStorage.removeItem(SUBJECT_KEY); } catch { /* not remembered */ }
  }, []);

  return (
    <KnowledgeMap
      language={language === 'ru' ? 'ru' : 'kk'}
      subjects={subjects}
      loading={selected && !content[selected] ? selected : null}
      selected={selected}
      onSelect={select}
      onOpenTopic={(subjectId, topicId) => navigateToTopic(subjectId, topicId, app.setActiveTab)}
      onTrainer={() => app.setActiveTab('trainer')}
    />
  );
}
